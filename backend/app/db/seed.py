"""Idempotent clean-setup bootstrap & sample data seeder for JANAPADA_COMPLETE.

Run from backend/:
    python -m app.db.seed
"""

from datetime import datetime, timezone
import os
from pathlib import Path
import struct
import zlib

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import PRIVACY_CONSENT_POLICY_VERSION, get_settings
from app.core.security import hash_password
from app.db.models import (
    Location,
    Opportunity,
    OpportunityCategory,
    OpportunityStatus,
    ProviderProfile,
    ProviderType,
    SeekerProfile,
    User,
    UserRole,
)
from app.db.session import SessionLocal


def _make_sample_png(rgb: tuple[int, int, int], width: int = 160, height: int = 100) -> bytes:
    """Create a valid minimal RGB PNG image using Python stdlib only."""
    r, g, b = rgb
    row = b"\x00" + bytes([r, g, b]) * width
    raw_data = row * height

    def _chunk(tag: bytes, data: bytes) -> bytes:
        crc = zlib.crc32(tag + data) & 0xFFFFFFFF
        return struct.pack("!I", len(data)) + tag + data + struct.pack("!I", crc)

    ihdr = struct.pack("!IIBBBBB", width, height, 8, 2, 0, 0, 0)
    idat = zlib.compress(raw_data)
    return (
        b"\x89PNG\r\n\x1a\n"
        + _chunk(b"IHDR", ihdr)
        + _chunk(b"IDAT", idat)
        + _chunk(b"IEND", b"")
    )


def _attach_sample_photo(
    listing: Opportunity, rgb: tuple[int, int, int], filename: str, upload_dir: str
) -> None:
    target_dir = Path(upload_dir) / "listings" / str(listing.id)
    target_dir.mkdir(parents=True, exist_ok=True)
    target_file = target_dir / filename
    if not target_file.exists():
        target_file.write_bytes(_make_sample_png(rgb))
    photo_url = f"/api/v1/opportunities/{listing.id}/photos/{filename}"
    if photo_url not in (listing.photo_urls or []):
        listing.photo_urls = [*(listing.photo_urls or []), photo_url]


def _get_or_create_location(
    db: Session,
    *,
    state: str,
    district: str,
    block: str | None = None,
    village_or_panchayat: str | None = None,
    pincode: str | None = None,
) -> Location:
    loc = (
        db.execute(
            select(Location).where(
                Location.state == state,
                Location.district == district,
                Location.block == block,
                Location.village_or_panchayat == village_or_panchayat,
            )
        )
        .scalars()
        .first()
    )
    if loc is not None:
        return loc
    loc = Location(
        state=state,
        district=district,
        block=block,
        village_or_panchayat=village_or_panchayat,
        pincode=pincode,
    )
    db.add(loc)
    db.flush()
    return loc


def seed_demo_data(db: Session, upload_dir: str | None = None) -> dict[str, int]:
    """Populate initial admin, seeker, verified providers, and rural listings idempotently.

    In production (`APP_ENV=production`), refuses to use built-in development passwords;
    provide `SEED_ADMIN_PASSWORD` and `SEED_DEMO_PASSWORD` (or separate
    `SEED_PROVIDER_PASSWORD` / `SEED_SEEKER_PASSWORD`) via environment variables.
    """
    settings = get_settings()
    resolved_upload_dir = upload_dir or settings.upload_dir
    now = datetime.now(timezone.utc)
    created_users = 0
    created_listings = 0

    is_prod = settings.app_env == "production"
    admin_email = (os.getenv("SEED_ADMIN_EMAIL") or "admin@janapada.in").strip()
    admin_password = (os.getenv("SEED_ADMIN_PASSWORD") or "").strip()
    demo_shared_password = (os.getenv("SEED_DEMO_PASSWORD") or "").strip()
    provider_password = (
        os.getenv("SEED_PROVIDER_PASSWORD") or demo_shared_password
    ).strip()
    seeker_password = (
        os.getenv("SEED_SEEKER_PASSWORD") or demo_shared_password
    ).strip()

    if is_prod:
        if len(admin_password) < 12 or len(provider_password) < 12 or len(seeker_password) < 12:
            raise RuntimeError(
                "Refusing to run seed with default development passwords in production. "
                "Set SEED_ADMIN_PASSWORD and SEED_DEMO_PASSWORD (min 12 chars each) in environment."
            )
    else:
        admin_password = admin_password or "AdminPass123!"
        provider_password = provider_password or "ProviderPass123!"
        seeker_password = seeker_password or "SeekerPass123!"

    # 1. Default Admin Account (for Admin Verification Desk)
    admin = db.execute(
        select(User).where(User.email == admin_email)
    ).scalar_one_or_none()
    if admin is None:
        admin = User(
            full_name="JANAPADA Community Verifier",
            phone_number="+919900000001",
            email=admin_email,
            password_hash=hash_password(admin_password),
            preferred_language="en",
            role=UserRole.ADMIN,
            is_active=True,
            consent_accepted=True,
            consent_accepted_at=now,
            consent_policy_version=PRIVACY_CONSENT_POLICY_VERSION,
        )
        db.add(admin)
        db.flush()
        created_users += 1

    # 2. Sample Seeker Account
    seeker_loc = _get_or_create_location(
        db, state="Andhra Pradesh", district="Guntur", block="Tenali", pincode="522201"
    )
    seeker_user = db.execute(
        select(User).where(User.email == "seeker@janapada.in")
    ).scalar_one_or_none()
    if seeker_user is None:
        seeker_user = User(
            full_name="Ananya Rao",
            phone_number="+919700000001",
            email="seeker@janapada.in",
            password_hash=hash_password(seeker_password),
            preferred_language="te",
            role=UserRole.SEEKER,
            is_active=True,
            location_id=seeker_loc.id,
            consent_accepted=True,
            consent_accepted_at=now,
            consent_policy_version=PRIVACY_CONSENT_POLICY_VERSION,
        )
        db.add(seeker_user)
        db.flush()
        db.add(
            SeekerProfile(
                user_id=seeker_user.id,
                skills=["bamboo craft", "weaving", "packaging", "milking"],
                constraints={
                    "max_travel_km": 30,
                    "available_hours_per_week": 24,
                    "assets_owned": ["bicycle", "smartphone"],
                    "preferred_categories": [],
                },
                livelihood_goals="Looking for local SHG/FPO craft or agri-processing opportunities near Guntur.",
            )
        )
        created_users += 1

    # 3. Sample Providers & Opportunities across all 7 rural categories
    providers_spec = [
        {
            "email": "tenali.shg@janapada.in",
            "phone": "+919800000011",
            "full_name": "Lakshmi Devi",
            "lang": "te",
            "org_name": "Tenali Pragati Mahila SHG",
            "ptype": ProviderType.SHG,
            "ent_cat": "Spices & Farm Produce",
            "bio": "Women-led organic turmeric and spice processing collective in Tenali.",
            "loc": ("Andhra Pradesh", "Guntur", "Tenali", "Angalakuduru", "522211"),
            "service_area": "Tenali & Guntur district",
            "listings": [
                {
                    "title": "Sun-Dried Organic Turmeric Powder — Tenali Women SHG",
                    "category": OpportunityCategory.AGRICULTURE_FARM_PRODUCTS,
                    "description": "Single-origin organic turmeric powder (haldi) grown without chemical pesticides and stone-milled by Tenali Pragati Mahila SHG.",
                    "offerings": ["organic turmeric powder", "haldi", "raw turmeric"],
                    "comp_min": 420.0,
                    "comp_max": 480.0,
                    "comp_unit": "INR/kg",
                    "capacity": "60 kg/week",
                    "seasonal": "In stock — immediate delivery confirmed",
                    "skills": ["packaging", "food processing"],
                    "tools": [],
                    "langs": ["Telugu", "English", "Hindi"],
                    "status": OpportunityStatus.VERIFIED,
                    "photo_rgb": (217, 119, 6),
                    "photo_name": "turmeric_sample.png",
                },
            ],
        },
        {
            "email": "narmada.dairy@janapada.in",
            "phone": "+919800000012",
            "full_name": "Meena Patel",
            "lang": "hi",
            "org_name": "Narmada Mahila Dairy Collective",
            "ptype": ProviderType.DAIRY_ENTERPRISE,
            "ent_cat": "Dairy & Bilona Ghee",
            "bio": "Village dairy collective supplying fresh A2 cow milk and traditional bilona ghee.",
            "loc": ("Madhya Pradesh", "Sehore", "Ichhawar", "Brijishnagar", "466115"),
            "service_area": "Ichhawar block & Sehore district",
            "listings": [
                {
                    "title": "Fresh A2 Cow Milk & Traditional Bilona Ghee",
                    "category": OpportunityCategory.DAIRY_ALLIED_LIVELIHOODS,
                    "description": "Daily morning cow milk collection and small-batch bilona ghee prepared by rural dairy women in Ichhawar.",
                    "offerings": ["a2 cow milk", "bilona ghee", "fresh curd"],
                    "comp_min": 70.0,
                    "comp_max": 85.0,
                    "comp_unit": "INR/litre",
                    "capacity": "40 litres/day",
                    "seasonal": "Year-round",
                    "skills": ["milking", "dairy management"],
                    "tools": ["milk can"],
                    "langs": ["Hindi"],
                    "status": OpportunityStatus.VERIFIED,
                    "photo_rgb": (31, 122, 76),
                    "photo_name": "dairy_sample.png",
                },
                {
                    "title": "Dairy Collection & Quality Testing Assistant (Submitted for Review)",
                    "category": OpportunityCategory.DAIRY_ALLIED_LIVELIHOODS,
                    "description": "Morning milk collection and lactometer testing support at Brijishnagar village dairy booth.",
                    "offerings": ["milk collection", "quality testing"],
                    "comp_min": 6500.0,
                    "comp_max": 8000.0,
                    "comp_unit": "INR/month",
                    "capacity": "2 positions",
                    "seasonal": "Year-round",
                    "skills": ["milking", "quality testing"],
                    "tools": ["bicycle"],
                    "langs": ["Hindi"],
                    "status": OpportunityStatus.SUBMITTED,
                    "photo_rgb": None,
                    "photo_name": None,
                },
            ],
        },
        {
            "email": "annapurna.food@janapada.in",
            "phone": "+919800000013",
            "full_name": "Padma Kumari",
            "lang": "te",
            "org_name": "Annapurna Village Kitchen SHG",
            "ptype": ProviderType.TRADITIONAL_FOOD_MAKER,
            "ent_cat": "Traditional Meals & Pickles",
            "bio": "Authentic Andhra village meals, millet snacks, and homemade pickles near Vijayawada.",
            "loc": ("Andhra Pradesh", "Vijayawada", "Kondapalli", "Kondapalli", "521228"),
            "service_area": "Vijayawada & NTR district",
            "listings": [
                {
                    "title": "Kondapalli Traditional Village Food Experience & Millet Thali",
                    "category": OpportunityCategory.TRADITIONAL_FOOD,
                    "description": "Home-cooked traditional village food experience for families with millet rotis, gongura pickle, and palm jaggery sweets.",
                    "offerings": ["traditional village food", "family meal", "mango pickle", "jaggery"],
                    "comp_min": 350.0,
                    "comp_max": 500.0,
                    "comp_unit": "INR/person",
                    "capacity": "Up to 20 guests/day",
                    "seasonal": "Weekend & Year-round",
                    "skills": ["cooking", "hygiene"],
                    "tools": [],
                    "langs": ["Telugu", "English", "Hindi"],
                    "status": OpportunityStatus.VERIFIED,
                    "photo_rgb": None,
                    "photo_name": None,
                },
            ],
        },
        {
            "email": "kondapalli.craft@janapada.in",
            "phone": "+919800000014",
            "full_name": "Ramesh Acharya",
            "lang": "te",
            "org_name": "Kondapalli Artisan Guild",
            "ptype": ProviderType.ARTISAN,
            "ent_cat": "Handicrafts & Bamboo",
            "bio": "Traditional bamboo weavers and wooden toy artisans preserving regional rural crafts.",
            "loc": ("Andhra Pradesh", "Vijayawada", "Kondapalli", "Kondapalli", "521228"),
            "service_area": "Vijayawada & Guntur",
            "listings": [
                {
                    "title": "Handwoven Bamboo Baskets & Eco Lampshades",
                    "category": OpportunityCategory.ARTS_HANDICRAFTS,
                    "description": "Handcrafted bamboo storage baskets, winnowing trays, and woven lampshades by village artisans.",
                    "offerings": ["bamboo baskets", "woven lampshades", "handicrafts"],
                    "comp_min": 320.0,
                    "comp_max": 850.0,
                    "comp_unit": "INR/piece",
                    "capacity": "35 pieces/week",
                    "seasonal": "Year-round",
                    "skills": ["bamboo craft", "weaving"],
                    "tools": [],
                    "langs": ["Telugu", "Hindi"],
                    "status": OpportunityStatus.VERIFIED,
                    "photo_rgb": None,
                    "photo_name": None,
                },
            ],
        },
        {
            "email": "haritha.homestay@janapada.in",
            "phone": "+919800000015",
            "full_name": "Suresh Reddy",
            "lang": "te",
            "org_name": "Haritha Eco Farm Homestay",
            "ptype": ProviderType.HOMESTAY_OWNER,
            "ent_cat": "Rural Eco-Tourism",
            "bio": "Organic farm stay and guided village heritage walk along the Krishna river belt.",
            "loc": ("Andhra Pradesh", "Vijayawada", "Ibrahimpatnam", "Mulapadu", "521456"),
            "service_area": "Vijayawada rural belt",
            "listings": [
                {
                    "title": "Krishna River Organic Farm Stay & Village Walk",
                    "category": OpportunityCategory.RURAL_EXPERIENCES_TOURISM,
                    "description": "Peaceful rural homestay with guided orchard walk, bullock-cart ride, and farm-to-table breakfast.",
                    "offerings": ["farm stay", "village tour", "homestay"],
                    "comp_min": 1200.0,
                    "comp_max": 1800.0,
                    "comp_unit": "INR/night",
                    "capacity": "3 cottages",
                    "seasonal": "October to March",
                    "skills": ["hospitality"],
                    "tools": [],
                    "langs": ["Telugu", "English", "Hindi"],
                    "status": OpportunityStatus.VERIFIED,
                    "photo_rgb": None,
                    "photo_name": None,
                },
            ],
        },
        {
            "email": "surya.services@janapada.in",
            "phone": "+919800000016",
            "full_name": "Mahesh Verma",
            "lang": "hi",
            "org_name": "Gramin Solar & Repair Kendra",
            "ptype": ProviderType.LOCAL_ENTERPRISE,
            "ent_cat": "Rural Solar & Equipment Services",
            "bio": "Block-level solar pump maintenance, LED repair, and rural electrical service center.",
            "loc": ("Madhya Pradesh", "Sehore", "Sehore", "Sonda", "466001"),
            "service_area": "Sehore & Bhopal rural",
            "listings": [
                {
                    "title": "Solar Pump & Rural Inverter Repair Service",
                    "category": OpportunityCategory.LOCAL_SERVICES,
                    "description": "On-site solar water pump, home lighting, and battery maintenance across Sehore villages.",
                    "offerings": ["solar repair", "electrical maintenance"],
                    "comp_min": 300.0,
                    "comp_max": 900.0,
                    "comp_unit": "INR/visit",
                    "capacity": "8 visits/day",
                    "seasonal": "Year-round",
                    "skills": ["solar repair", "electrical work"],
                    "tools": ["solar toolkit", "two-wheeler"],
                    "langs": ["Hindi"],
                    "status": OpportunityStatus.VERIFIED,
                    "photo_rgb": None,
                    "photo_name": None,
                },
            ],
        },
        {
            "email": "kaushal.training@janapada.in",
            "phone": "+919800000017",
            "full_name": "Dr. Kavita Sharma",
            "lang": "hi",
            "org_name": "Janapada Gramin Kaushal Kendra",
            "ptype": ProviderType.NGO,
            "ent_cat": "Vocational Skill Training",
            "bio": "Practical block-level rural livelihood training cohorts for tailoring, solar tech, and SHG bookkeeping.",
            "loc": ("Andhra Pradesh", "Guntur", "Mangalagiri", "Mangalagiri", "522503"),
            "service_area": "Guntur & Mangalagiri",
            "listings": [
                {
                    "title": "SHG Bookkeeping & Natural Spice Packaging Workshop",
                    "category": OpportunityCategory.TRAINING_SKILL_OPPORTUNITIES,
                    "description": "2-week hands-on training cohort covering FSSAI hygiene, spice packaging, and digital bookkeeping for rural women.",
                    "offerings": ["skill training", "packaging workshop", "bookkeeping"],
                    "comp_min": 0.0,
                    "comp_max": 0.0,
                    "comp_unit": "INR (Free NGO cohort)",
                    "capacity": "25 seats/batch",
                    "seasonal": "Winter & Summer cohorts",
                    "skills": ["packaging", "record keeping"],
                    "tools": [],
                    "langs": ["Telugu", "Hindi", "English"],
                    "status": OpportunityStatus.VERIFIED,
                    "photo_rgb": None,
                    "photo_name": None,
                },
            ],
        },
    ]

    for pspec in providers_spec:
        state, district, block, village, pincode = pspec["loc"]
        loc = _get_or_create_location(
            db,
            state=state,
            district=district,
            block=block,
            village_or_panchayat=village,
            pincode=pincode,
        )
        user = db.execute(
            select(User).where(User.email == pspec["email"])
        ).scalar_one_or_none()
        if user is None:
            user = User(
                full_name=pspec["full_name"],
                phone_number=pspec["phone"],
                email=pspec["email"],
                password_hash=hash_password(provider_password),
                preferred_language=pspec["lang"],
                role=UserRole.PROVIDER,
                is_active=True,
                location_id=loc.id,
                consent_accepted=True,
                consent_accepted_at=now,
                consent_policy_version=PRIVACY_CONSENT_POLICY_VERSION,
            )
            db.add(user)
            db.flush()
            created_users += 1

        profile = db.execute(
            select(ProviderProfile).where(ProviderProfile.user_id == user.id)
        ).scalar_one_or_none()
        if profile is None:
            profile = ProviderProfile(
                user_id=user.id,
                organization_name=pspec["org_name"],
                provider_type=pspec["ptype"],
                enterprise_category=pspec["ent_cat"],
                bio=pspec["bio"],
                contact_phone=pspec["phone"],
                contact_email=pspec["email"],
                show_phone_publicly=False,
                show_email_publicly=False,
                preferred_contact_channel="platform_enquiry",
                service_area_description=pspec["service_area"],
                is_verified=True,
                location_id=loc.id,
            )
            db.add(profile)
            db.flush()

        for lspec in pspec["listings"]:
            existing_opp = db.execute(
                select(Opportunity).where(
                    Opportunity.provider_id == profile.id,
                    Opportunity.title == lspec["title"],
                )
            ).scalar_one_or_none()
            if existing_opp is not None:
                continue

            is_ver = lspec["status"] == OpportunityStatus.VERIFIED
            opp = Opportunity(
                provider_id=profile.id,
                location_id=loc.id,
                title=lspec["title"],
                category=lspec["category"],
                description=lspec["description"],
                offerings=lspec["offerings"],
                compensation_min=lspec["comp_min"],
                compensation_max=lspec["comp_max"],
                compensation_unit=lspec["comp_unit"],
                service_area=pspec["service_area"],
                capacity_or_quantity=lspec["capacity"],
                seasonal_availability=lspec["seasonal"],
                required_skills=lspec["skills"],
                required_tools_assets=lspec["tools"],
                language_requirements=lspec["langs"],
                enquiry_preferences={"preferred_channel": "platform_enquiry"},
                status=lspec["status"],
                is_community_verified=is_ver,
                submitted_at=now,
                verified_at=now if is_ver else None,
                reviewed_by_user_id=admin.id if is_ver else None,
            )
            db.add(opp)
            db.flush()
            if lspec["photo_rgb"] and lspec["photo_name"]:
                _attach_sample_photo(
                    opp, lspec["photo_rgb"], lspec["photo_name"], resolved_upload_dir
                )
            created_listings += 1

    db.commit()
    return {"created_users": created_users, "created_listings": created_listings}


if __name__ == "__main__":
    with SessionLocal() as session:
        summary = seed_demo_data(session)
        print(
            f"JANAPADA seed complete: {summary['created_users']} users, "
            f"{summary['created_listings']} listings created."
        )
