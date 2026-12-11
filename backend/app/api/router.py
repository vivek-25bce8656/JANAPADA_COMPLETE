"""Main API v1 router aggregator."""

from fastapi import APIRouter

from app.api.routes import (
    admin_listings,
    ai_assist,
    auth,
    discovery,
    enquiries,
    health,
    listings,
    provider,
    public_listings,
    seeker,
)

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(auth.router)
api_router.include_router(provider.router)
api_router.include_router(listings.router)
api_router.include_router(ai_assist.router)
api_router.include_router(admin_listings.router)
api_router.include_router(admin_listings.admin_ops_router)
api_router.include_router(public_listings.router)
api_router.include_router(enquiries.router)
api_router.include_router(discovery.router)
api_router.include_router(seeker.router)
