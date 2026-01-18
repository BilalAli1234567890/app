from fastapi import FastAPI, APIRouter, HTTPException, Request, Header, Response, Cookie
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, CheckoutSessionRequest
from emergentintegrations.llm.chat import LlmChat, UserMessage
import bcrypt
import jwt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# JWT Secret
JWT_SECRET = os.environ.get('JWT_SECRET', 'luxury-perfume-secret-key-2025')
STRIPE_API_KEY = os.environ['STRIPE_API_KEY']
EMERGENT_LLM_KEY = os.environ['EMERGENT_LLM_KEY']

# ==================== MODELS ====================

# User Models
class User(BaseModel):
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    vip_status: bool = False
    vip_type: Optional[str] = None  # 'admin', 'subscription', 'points'
    reward_points: int = 0
    created_at: datetime

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserSession(BaseModel):
    session_token: str
    user_id: str
    expires_at: datetime
    created_at: datetime

# Product Models
class Product(BaseModel):
    product_id: str
    name: str
    description: str
    category: str
    price: float
    images: List[str]
    intensity: str  # 'light', 'medium', 'strong'
    longevity: str  # 'short', 'medium', 'long'
    notes: Dict[str, List[str]]  # {'top': [...], 'middle': [...], 'base': [...]}
    is_vip_exclusive: bool = False
    stock: int = 100
    created_at: datetime

class ProductCreate(BaseModel):
    name: str
    description: str
    category: str
    price: float
    images: List[str]
    intensity: str
    longevity: str
    notes: Dict[str, List[str]]
    is_vip_exclusive: bool = False
    stock: int = 100

# Category Model
class Category(BaseModel):
    category_id: str
    name: str
    slug: str
    description: str
    image: str

class CategoryCreate(BaseModel):
    name: str
    slug: str
    description: str
    image: str

# Custom Perfume Models
class CustomPerfume(BaseModel):
    custom_id: str
    user_id: str
    bottle_shape: str
    bottle_color: str
    fragrance_notes: Dict[str, List[str]]
    label_text: str
    packaging_type: str
    ml_score: float
    ml_recommendation: Optional[str] = None
    price: float
    status: str  # 'draft', 'saved', 'ordered'
    created_at: datetime

class CustomPerfumeCreate(BaseModel):
    bottle_shape: str
    bottle_color: str
    fragrance_notes: Dict[str, List[str]]
    label_text: str
    packaging_type: str

# Order Models
class OrderItem(BaseModel):
    product_id: Optional[str] = None
    custom_perfume_id: Optional[str] = None
    quantity: int
    price: float

class Order(BaseModel):
    order_id: str
    user_id: str
    items: List[OrderItem]
    total: float
    status: str  # 'pending', 'processing', 'shipped', 'delivered'
    payment_status: str  # 'pending', 'paid', 'failed'
    shipping_address: Dict[str, str]
    created_at: datetime

class OrderCreate(BaseModel):
    items: List[OrderItem]
    shipping_address: Dict[str, str]

# Cart & Wishlist
class CartItem(BaseModel):
    product_id: str
    quantity: int

class AddressCreate(BaseModel):
    label: str
    street: str
    city: str
    state: str
    zip_code: str
    country: str

# Payment Transaction
class PaymentTransaction(BaseModel):
    transaction_id: str
    session_id: str
    amount: float
    currency: str
    status: str
    payment_status: str
    metadata: Dict[str, Any]
    user_id: Optional[str] = None
    created_at: datetime

# ==================== HELPER FUNCTIONS ====================

def create_jwt_token(user_id: str) -> str:
    payload = {
        'user_id': user_id,
        'exp': datetime.now(timezone.utc) + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm='HS256')

def verify_jwt_token(token: str) -> Optional[str]:
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=['HS256'])
        return payload.get('user_id')
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None

async def get_current_user(authorization: Optional[str] = Header(None), session_token: Optional[str] = Cookie(None)) -> Optional[User]:
    # Check session_token from cookie first
    if session_token:
        session_doc = await db.user_sessions.find_one({'session_token': session_token}, {'_id': 0})
        if session_doc:
            expires_at = session_doc['expires_at']
            if isinstance(expires_at, str):
                expires_at = datetime.fromisoformat(expires_at)
            if expires_at.tzinfo is None:
                expires_at = expires_at.replace(tzinfo=timezone.utc)
            if expires_at > datetime.now(timezone.utc):
                user_doc = await db.users.find_one({'user_id': session_doc['user_id']}, {'_id': 0})
                if user_doc:
                    if isinstance(user_doc['created_at'], str):
                        user_doc['created_at'] = datetime.fromisoformat(user_doc['created_at'])
                    return User(**user_doc)
    
    # Fallback to Authorization header (JWT)
    if authorization and authorization.startswith('Bearer '):
        token = authorization.split(' ')[1]
        user_id = verify_jwt_token(token)
        if user_id:
            user_doc = await db.users.find_one({'user_id': user_id}, {'_id': 0})
            if user_doc:
                if isinstance(user_doc['created_at'], str):
                    user_doc['created_at'] = datetime.fromisoformat(user_doc['created_at'])
                return User(**user_doc)
    return None

# ==================== AUTH ROUTES ====================

@api_router.post('/auth/signup')
async def signup(user_data: UserCreate):
    # Check if user exists
    existing = await db.users.find_one({'email': user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail='User already exists')
    
    # Hash password
    hashed = bcrypt.hashpw(user_data.password.encode('utf-8'), bcrypt.gensalt())
    
    # Create user
    user_id = f\"user_{uuid.uuid4().hex[:12]}\"
    user = {
        'user_id': user_id,
        'email': user_data.email,
        'name': user_data.name,
        'password_hash': hashed.decode('utf-8'),
        'vip_status': False,
        'vip_type': None,
        'reward_points': 0,
        'created_at': datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(user)
    
    # Create JWT token
    token = create_jwt_token(user_id)
    
    user_response = await db.users.find_one({'user_id': user_id}, {'_id': 0, 'password_hash': 0})
    user_response['created_at'] = datetime.fromisoformat(user_response['created_at'])
    
    return {'token': token, 'user': User(**user_response)}

@api_router.post('/auth/login')
async def login(credentials: UserLogin):
    user = await db.users.find_one({'email': credentials.email})
    if not user:
        raise HTTPException(status_code=401, detail='Invalid credentials')
    
    # Verify password
    if not bcrypt.checkpw(credentials.password.encode('utf-8'), user['password_hash'].encode('utf-8')):
        raise HTTPException(status_code=401, detail='Invalid credentials')
    
    # Create JWT token
    token = create_jwt_token(user['user_id'])
    
    user_response = await db.users.find_one({'user_id': user['user_id']}, {'_id': 0, 'password_hash': 0})
    user_response['created_at'] = datetime.fromisoformat(user_response['created_at'])
    
    return {'token': token, 'user': User(**user_response)}

@api_router.get('/auth/me')
async def get_me(user: User = Header(None)):
    current_user = await get_current_user()
    if not current_user:
        raise HTTPException(status_code=401, detail='Not authenticated')
    return current_user

@api_router.post('/auth/session')
async def create_session(request: Request, response: Response):
    data = await request.json()
    session_id = data.get('session_id')
    
    if not session_id:
        raise HTTPException(status_code=400, detail='session_id required')
    
    # Call Emergent Auth API
    import httpx
    async with httpx.AsyncClient() as client:
        headers = {'X-Session-ID': session_id}
        resp = await client.get('https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data', headers=headers)
        if resp.status_code != 200:
            raise HTTPException(status_code=400, detail='Invalid session')
        
        session_data = resp.json()
    
    # Check if user exists, create if not
    user_doc = await db.users.find_one({'email': session_data['email']})
    if not user_doc:
        user_id = f\"user_{uuid.uuid4().hex[:12]}\"
        user_doc = {
            'user_id': user_id,
            'email': session_data['email'],
            'name': session_data['name'],
            'picture': session_data.get('picture'),
            'vip_status': False,
            'vip_type': None,
            'reward_points': 0,
            'created_at': datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(user_doc)
    else:
        user_id = user_doc['user_id']
        # Update user info
        await db.users.update_one(
            {'user_id': user_id},
            {'$set': {'name': session_data['name'], 'picture': session_data.get('picture')}}
        )
    
    # Create session
    session_token = session_data['session_token']
    session_doc = {
        'session_token': session_token,
        'user_id': user_id,
        'expires_at': datetime.now(timezone.utc) + timedelta(days=7),
        'created_at': datetime.now(timezone.utc)
    }
    await db.user_sessions.insert_one(session_doc)
    
    # Set httpOnly cookie
    response.set_cookie(
        key='session_token',
        value=session_token,
        httponly=True,
        secure=True,
        samesite='none',
        path='/',
        max_age=7 * 24 * 60 * 60
    )
    
    user_response = await db.users.find_one({'user_id': user_id}, {'_id': 0, 'password_hash': 0})
    user_response['created_at'] = datetime.fromisoformat(user_response['created_at'])
    
    return User(**user_response)

@api_router.post('/auth/logout')
async def logout(response: Response, session_token: Optional[str] = Cookie(None)):
    if session_token:
        await db.user_sessions.delete_one({'session_token': session_token})
    response.delete_cookie('session_token', path='/', samesite='none')
    return {'message': 'Logged out successfully'}

# ==================== PRODUCT ROUTES ====================

@api_router.get('/products', response_model=List[Product])
async def get_products(
    category: Optional[str] = None,
    intensity: Optional[str] = None,
    longevity: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    vip_only: Optional[bool] = None
):
    query = {}
    if category:
        query['category'] = category
    if intensity:
        query['intensity'] = intensity
    if longevity:
        query['longevity'] = longevity
    if min_price is not None or max_price is not None:
        query['price'] = {}
        if min_price is not None:
            query['price']['$gte'] = min_price
        if max_price is not None:
            query['price']['$lte'] = max_price
    if vip_only is not None:
        query['is_vip_exclusive'] = vip_only
    
    products = await db.products.find(query, {'_id': 0}).to_list(1000)
    for product in products:
        if isinstance(product['created_at'], str):
            product['created_at'] = datetime.fromisoformat(product['created_at'])
    return products

@api_router.get('/products/{product_id}', response_model=Product)
async def get_product(product_id: str):
    product = await db.products.find_one({'product_id': product_id}, {'_id': 0})
    if not product:
        raise HTTPException(status_code=404, detail='Product not found')
    if isinstance(product['created_at'], str):
        product['created_at'] = datetime.fromisoformat(product['created_at'])
    return Product(**product)

@api_router.post('/products', response_model=Product)
async def create_product(product_data: ProductCreate):
    current_user = await get_current_user()
    if not current_user or not current_user.vip_status or current_user.vip_type != 'admin':
        raise HTTPException(status_code=403, detail='Admin access required')
    
    product_id = f\"prod_{uuid.uuid4().hex[:12]}\"
    product = product_data.model_dump()
    product['product_id'] = product_id
    product['created_at'] = datetime.now(timezone.utc).isoformat()
    
    await db.products.insert_one(product)
    
    product['created_at'] = datetime.fromisoformat(product['created_at'])
    return Product(**product)

# ==================== CUSTOM PERFUME ROUTES ====================

@api_router.post('/custom-perfume/recommend')
async def get_perfume_recommendation(notes_data: Dict[str, List[str]]):
    # Use GPT-5.2 to generate recommendations
    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=f\"perfume_{uuid.uuid4().hex[:8]}\",
        system_message=\"You are a master perfumer AI. Analyze fragrance note combinations and provide expert recommendations.\"
    ).with_model('openai', 'gpt-5.2')
    
    prompt = f\"\"\"Analyze these perfume notes and provide a detailed recommendation:
Top Notes: {', '.join(notes_data.get('top', []))}
Middle Notes: {', '.join(notes_data.get('middle', []))}
Base Notes: {', '.join(notes_data.get('base', []))}

Provide:
1. A Perfect Blend Score (0-100)
2. Harmony analysis
3. Suggested adjustments if needed
4. Expected longevity and intensity
5. Mood/occasion suitability

Format as JSON with keys: score, harmony, adjustments, longevity, intensity, mood\"\"\"
    
    message = UserMessage(text=prompt)
    response = await chat.send_message(message)
    
    return {'recommendation': response, 'notes': notes_data}

@api_router.post('/custom-perfume', response_model=CustomPerfume)
async def create_custom_perfume(perfume_data: CustomPerfumeCreate):
    current_user = await get_current_user()
    if not current_user:
        raise HTTPException(status_code=401, detail='Authentication required')
    
    custom_id = f\"custom_{uuid.uuid4().hex[:12]}\"
    
    # Calculate price based on notes complexity
    base_price = 150.0
    note_count = len(perfume_data.fragrance_notes.get('top', [])) + len(perfume_data.fragrance_notes.get('middle', [])) + len(perfume_data.fragrance_notes.get('base', []))
    price = base_price + (note_count * 15.0)
    
    custom_perfume = perfume_data.model_dump()
    custom_perfume['custom_id'] = custom_id
    custom_perfume['user_id'] = current_user.user_id
    custom_perfume['ml_score'] = 85.0  # Default, should be from AI
    custom_perfume['price'] = price
    custom_perfume['status'] = 'saved'
    custom_perfume['created_at'] = datetime.now(timezone.utc).isoformat()
    
    await db.custom_perfumes.insert_one(custom_perfume)
    
    custom_perfume['created_at'] = datetime.fromisoformat(custom_perfume['created_at'])
    return CustomPerfume(**custom_perfume)

@api_router.get('/custom-perfume', response_model=List[CustomPerfume])
async def get_my_custom_perfumes():
    current_user = await get_current_user()
    if not current_user:
        raise HTTPException(status_code=401, detail='Authentication required')
    
    perfumes = await db.custom_perfumes.find({'user_id': current_user.user_id}, {'_id': 0}).to_list(1000)
    for perfume in perfumes:
        if isinstance(perfume['created_at'], str):
            perfume['created_at'] = datetime.fromisoformat(perfume['created_at'])
    return perfumes

# ==================== CART & WISHLIST ROUTES ====================

@api_router.post('/cart/add')
async def add_to_cart(item: CartItem):
    current_user = await get_current_user()
    if not current_user:
        raise HTTPException(status_code=401, detail='Authentication required')
    
    cart = await db.cart.find_one({'user_id': current_user.user_id})
    if not cart:
        cart = {'user_id': current_user.user_id, 'items': []}
    
    # Check if item exists, update quantity
    existing_item = next((i for i in cart.get('items', []) if i['product_id'] == item.product_id), None)
    if existing_item:
        existing_item['quantity'] += item.quantity
    else:
        cart.setdefault('items', []).append(item.model_dump())
    
    await db.cart.update_one(
        {'user_id': current_user.user_id},
        {'$set': cart},
        upsert=True
    )
    
    return {'message': 'Item added to cart', 'cart': cart}

@api_router.get('/cart')
async def get_cart():
    current_user = await get_current_user()
    if not current_user:
        raise HTTPException(status_code=401, detail='Authentication required')
    
    cart = await db.cart.find_one({'user_id': current_user.user_id}, {'_id': 0})
    return cart or {'user_id': current_user.user_id, 'items': []}

@api_router.post('/wishlist/add/{product_id}')
async def add_to_wishlist(product_id: str):
    current_user = await get_current_user()
    if not current_user:
        raise HTTPException(status_code=401, detail='Authentication required')
    
    await db.wishlist.update_one(
        {'user_id': current_user.user_id},
        {'$addToSet': {'product_ids': product_id}},
        upsert=True
    )
    
    return {'message': 'Added to wishlist'}

@api_router.get('/wishlist')
async def get_wishlist():
    current_user = await get_current_user()
    if not current_user:
        raise HTTPException(status_code=401, detail='Authentication required')
    
    wishlist = await db.wishlist.find_one({'user_id': current_user.user_id}, {'_id': 0})
    if not wishlist:
        return {'product_ids': []}
    
    products = await db.products.find({'product_id': {'$in': wishlist.get('product_ids', [])}}, {'_id': 0}).to_list(1000)
    for product in products:
        if isinstance(product['created_at'], str):
            product['created_at'] = datetime.fromisoformat(product['created_at'])
    return {'products': products}

# ==================== ORDER & PAYMENT ROUTES ====================

@api_router.post('/checkout/create-session')
async def create_checkout_session(request: Request):
    current_user = await get_current_user()
    if not current_user:
        raise HTTPException(status_code=401, detail='Authentication required')
    
    data = await request.json()
    amount = data.get('amount')
    order_id = data.get('order_id')
    host_url = data.get('host_url')
    
    if not amount or not host_url:
        raise HTTPException(status_code=400, detail='Missing required fields')
    
    webhook_url = f\"{host_url}/api/webhook/stripe\"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    success_url = f\"{host_url}/checkout/success?session_id={{{{CHECKOUT_SESSION_ID}}}}\"
    cancel_url = f\"{host_url}/checkout/cancel\"
    
    checkout_request = CheckoutSessionRequest(
        amount=float(amount),
        currency='usd',
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={'user_id': current_user.user_id, 'order_id': order_id}
    )
    
    session = await stripe_checkout.create_checkout_session(checkout_request)
    
    # Create payment transaction record
    transaction = {
        'transaction_id': f\"txn_{uuid.uuid4().hex[:12]}\",
        'session_id': session.session_id,
        'amount': amount,
        'currency': 'usd',
        'status': 'initiated',
        'payment_status': 'pending',
        'metadata': {'user_id': current_user.user_id, 'order_id': order_id},
        'user_id': current_user.user_id,
        'created_at': datetime.now(timezone.utc).isoformat()
    }
    await db.payment_transactions.insert_one(transaction)
    
    return session

@api_router.get('/checkout/status/{session_id}')
async def get_checkout_status(session_id: str):
    webhook_url = f\"{os.environ.get('REACT_APP_BACKEND_URL', 'http://localhost:8001')}/api/webhook/stripe\"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    status = await stripe_checkout.get_checkout_status(session_id)
    
    # Update transaction
    transaction = await db.payment_transactions.find_one({'session_id': session_id})
    if transaction and transaction['payment_status'] != 'paid' and status.payment_status == 'paid':
        await db.payment_transactions.update_one(
            {'session_id': session_id},
            {'$set': {'payment_status': status.payment_status, 'status': 'completed'}}
        )
        
        # Update order if exists
        if transaction.get('metadata', {}).get('order_id'):
            await db.orders.update_one(
                {'order_id': transaction['metadata']['order_id']},
                {'$set': {'payment_status': 'paid', 'status': 'processing'}}
            )
    
    return status

@api_router.post('/webhook/stripe')
async def stripe_webhook(request: Request):
    body = await request.body()
    signature = request.headers.get('Stripe-Signature', '')
    
    webhook_url = f\"{os.environ.get('REACT_APP_BACKEND_URL', 'http://localhost:8001')}/api/webhook/stripe\"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    try:
        webhook_response = await stripe_checkout.handle_webhook(body, signature)
        return {'status': 'success', 'event': webhook_response.event_type}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@api_router.post('/orders', response_model=Order)
async def create_order(order_data: OrderCreate):
    current_user = await get_current_user()
    if not current_user:
        raise HTTPException(status_code=401, detail='Authentication required')
    
    order_id = f\"order_{uuid.uuid4().hex[:12]}\"
    total = sum(item.price * item.quantity for item in order_data.items)
    
    order = {
        'order_id': order_id,
        'user_id': current_user.user_id,
        'items': [item.model_dump() for item in order_data.items],
        'total': total,
        'status': 'pending',
        'payment_status': 'pending',
        'shipping_address': order_data.shipping_address,
        'created_at': datetime.now(timezone.utc).isoformat()
    }
    
    await db.orders.insert_one(order)
    
    # Clear cart
    await db.cart.delete_one({'user_id': current_user.user_id})
    
    order['created_at'] = datetime.fromisoformat(order['created_at'])
    return Order(**order)

@api_router.get('/orders', response_model=List[Order])
async def get_my_orders():
    current_user = await get_current_user()
    if not current_user:
        raise HTTPException(status_code=401, detail='Authentication required')
    
    orders = await db.orders.find({'user_id': current_user.user_id}, {'_id': 0}).sort('created_at', -1).to_list(1000)
    for order in orders:
        if isinstance(order['created_at'], str):
            order['created_at'] = datetime.fromisoformat(order['created_at'])
    return orders

# ==================== CATEGORY ROUTES ====================

@api_router.get('/categories', response_model=List[Category])
async def get_categories():
    categories = await db.categories.find({}, {'_id': 0}).to_list(1000)
    return categories

@api_router.post('/categories', response_model=Category)
async def create_category(category_data: CategoryCreate):
    current_user = await get_current_user()
    if not current_user or not current_user.vip_status or current_user.vip_type != 'admin':
        raise HTTPException(status_code=403, detail='Admin access required')
    
    category_id = f\"cat_{uuid.uuid4().hex[:12]}\"
    category = category_data.model_dump()
    category['category_id'] = category_id
    
    await db.categories.insert_one(category)
    return Category(**category)

# ==================== USER PROFILE ROUTES ====================

@api_router.get('/profile')
async def get_profile():
    current_user = await get_current_user()
    if not current_user:
        raise HTTPException(status_code=401, detail='Authentication required')
    return current_user

@api_router.put('/profile/vip-status')
async def update_vip_status(data: Dict[str, Any]):
    current_user = await get_current_user()
    if not current_user or not current_user.vip_status or current_user.vip_type != 'admin':
        raise HTTPException(status_code=403, detail='Admin access required')
    
    target_user_id = data.get('user_id')
    vip_status = data.get('vip_status')
    vip_type = data.get('vip_type')
    
    await db.users.update_one(
        {'user_id': target_user_id},
        {'$set': {'vip_status': vip_status, 'vip_type': vip_type}}
    )
    
    return {'message': 'VIP status updated'}

@api_router.post('/addresses')
async def create_address(address_data: AddressCreate):
    current_user = await get_current_user()
    if not current_user:
        raise HTTPException(status_code=401, detail='Authentication required')
    
    address_id = f\"addr_{uuid.uuid4().hex[:12]}\"
    address = address_data.model_dump()
    address['address_id'] = address_id
    address['user_id'] = current_user.user_id
    
    await db.addresses.insert_one(address)
    return address

@api_router.get('/addresses')
async def get_addresses():
    current_user = await get_current_user()
    if not current_user:
        raise HTTPException(status_code=401, detail='Authentication required')
    
    addresses = await db.addresses.find({'user_id': current_user.user_id}, {'_id': 0}).to_list(1000)
    return addresses

# ==================== ADMIN ROUTES ====================

@api_router.get('/admin/users')
async def get_all_users():
    current_user = await get_current_user()
    if not current_user or not current_user.vip_status or current_user.vip_type != 'admin':
        raise HTTPException(status_code=403, detail='Admin access required')
    
    users = await db.users.find({}, {'_id': 0, 'password_hash': 0}).to_list(1000)
    for user in users:
        if isinstance(user['created_at'], str):
            user['created_at'] = datetime.fromisoformat(user['created_at'])
    return users

@api_router.get('/admin/orders')
async def get_all_orders():
    current_user = await get_current_user()
    if not current_user or not current_user.vip_status or current_user.vip_type != 'admin':
        raise HTTPException(status_code=403, detail='Admin access required')
    
    orders = await db.orders.find({}, {'_id': 0}).sort('created_at', -1).to_list(1000)
    for order in orders:
        if isinstance(order['created_at'], str):
            order['created_at'] = datetime.fromisoformat(order['created_at'])
    return orders

# ==================== SEED DATA ====================

@api_router.post('/seed-data')
async def seed_initial_data():
    # Check if already seeded
    existing_products = await db.products.count_documents({})
    if existing_products > 0:
        return {'message': 'Data already seeded'}
    
    # Seed categories
    categories = [
        {
            'category_id': 'cat_spray',
            'name': 'Spray Perfumes',
            'slug': 'spray-perfumes',
            'description': 'Luxurious spray perfumes with lasting fragrance',
            'image': 'https://images.unsplash.com/photo-1760860992203-85ca32536788'
        },
        {
            'category_id': 'cat_rollon',
            'name': 'Roll-On Perfumes',
            'slug': 'roll-on-perfumes',
            'description': 'Convenient roll-on perfumes for on-the-go',
            'image': 'https://images.unsplash.com/photo-1672848700906-2b8ca62639e4'
        }
    ]
    await db.categories.insert_many(categories)
    
    # Seed products
    products = [
        {
            'product_id': f\"prod_{uuid.uuid4().hex[:12]}\",
            'name': 'Midnight Oud',
            'description': 'A deep, mysterious fragrance with oud and amber notes',
            'category': 'spray-perfumes',
            'price': 250.0,
            'images': ['https://images.unsplash.com/photo-1760860992203-85ca32536788'],
            'intensity': 'strong',
            'longevity': 'long',
            'notes': {
                'top': ['Bergamot', 'Saffron'],
                'middle': ['Rose', 'Jasmine'],
                'base': ['Oud', 'Amber', 'Musk']
            },
            'is_vip_exclusive': False,
            'stock': 100,
            'created_at': datetime.now(timezone.utc).isoformat()
        },
        {
            'product_id': f\"prod_{uuid.uuid4().hex[:12]}\",
            'name': 'Golden Dawn',
            'description': 'A fresh, uplifting scent perfect for daytime',
            'category': 'spray-perfumes',
            'price': 180.0,
            'images': ['https://images.unsplash.com/photo-1672848700906-2b8ca62639e4'],
            'intensity': 'medium',
            'longevity': 'medium',
            'notes': {
                'top': ['Citrus', 'Neroli'],
                'middle': ['Lavender', 'Geranium'],
                'base': ['Cedarwood', 'Sandalwood']
            },
            'is_vip_exclusive': False,
            'stock': 100,
            'created_at': datetime.now(timezone.utc).isoformat()
        },
        {
            'product_id': f\"prod_{uuid.uuid4().hex[:12]}\",
            'name': 'VIP Exclusive Noir',
            'description': 'An exclusive blend only for VIP members',
            'category': 'spray-perfumes',
            'price': 450.0,
            'images': ['https://images.unsplash.com/photo-1737424065216-bc51dd626175'],
            'intensity': 'strong',
            'longevity': 'long',
            'notes': {
                'top': ['Black Pepper', 'Pink Pepper'],
                'middle': ['Iris', 'Patchouli'],
                'base': ['Leather', 'Tobacco', 'Vanilla']
            },
            'is_vip_exclusive': True,
            'stock': 50,
            'created_at': datetime.now(timezone.utc).isoformat()
        }
    ]
    await db.products.insert_many(products)
    
    return {'message': 'Data seeded successfully'}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=[\"*\"],
    allow_headers=[\"*\"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event(\"shutdown\")
async def shutdown_db_client():
    client.close()
