# PropertyHub

A property buying/selling marketplace with Buyer, Seller, and Admin roles, direct
seller contact (call / WhatsApp / enquiry), and admin-moderated listings.

**Stack:** React (frontend) · Spring Boot + Spring Data JPA + Spring Security + JWT (backend) · PostgreSQL · Maven · Postman

---

## 1. Project Architecture

```
propertyhub/
├── propertyhub-backend/     Spring Boot REST API (Maven project)
│   ├── src/main/java/com/propertyhub/
│   │   ├── entity/          JPA entities (User, Property, Favorite, Enquiry, enums)
│   │   ├── repository/      Spring Data JPA repositories + search Specification
│   │   ├── dto/              Request/response objects
│   │   ├── security/         JWT util, filter, UserDetailsService, SecurityUtils
│   │   ├── service/          Business logic
│   │   ├── controller/       REST controllers
│   │   ├── exception/        Custom exceptions + global handler
│   │   └── config/           Spring Security configuration
│   ├── src/main/resources/application.properties
│   ├── database/propertyhub_schema.sql   Reference SQL schema + optional admin seed
│   ├── postman/PropertyHub.postman_collection.json
│   └── pom.xml
│
└── propertyhub-frontend/    React app (Create React App structure)
    ├── src/
    │   ├── api/              axios instance + all API calls
    │   ├── context/          AuthContext (JWT session state)
    │   ├── components/       Navbar, Footer, PropertyCard, PrivateRoute
    │   ├── pages/             Home, Login, Register, PropertyListing, PropertyDetails,
    │   │                      AddProperty, AddLand, Buyer/Seller/Admin Dashboards,
    │   │                      MyProperties, FavoriteProperties, Enquiries, Profile
    │   ├── utils/format.js   Price/date/WhatsApp-link helpers
    │   ├── App.js             Routes
    │   └── App.css            Design tokens + all component styles
    └── package.json
```

**Why Land/Plot isn't a separate table:** the spec asks to avoid unnecessary complex
relationships. Land and Plot are just `propertyType` values on the same `Property`
entity, with a few nullable land-only columns (`landType`, `plotSize`, `areaUnit`,
`locationDetails`). This keeps one clean `Property` table instead of duplicating
90% of the same fields in a second `Land` table, while `/api/land/**` still gives
you dedicated endpoints and search that only look at LAND/PLOT rows.

## 2. Database Schema

See `propertyhub-backend/database/propertyhub_schema.sql` for the full reference
schema (tables, constraints, indexes) and an optional admin seed user. In practice
you don't need to run this by hand — with `spring.jpa.hibernate.ddl-auto=update`,
Hibernate creates/updates the tables automatically the first time you start the app.

**Relationships**
- `User (1) —— (many) Property` via `seller_id`
- `User (1) —— (many) Favorite` via `buyer_id`, `Property (1) —— (many) Favorite` via `property_id`
- `User (1) —— (many) Enquiry` (as buyer, via `buyer_id`; as seller, via `seller_id`), `Property (1) —— (many) Enquiry`

## 3. API Endpoints

| Area | Method | Endpoint | Access |
|---|---|---|---|
| Auth | POST | `/api/auth/register` | Public |
| Auth | POST | `/api/auth/login` | Public |
| Auth | POST | `/api/auth/logout` | Public (client discards JWT) |
| Users | GET/PUT | `/api/users/me` | Authenticated |
| Users | PUT | `/api/users/me/contact-privacy` | Authenticated (Seller) |
| Properties | POST | `/api/properties` | Seller |
| Properties | PUT/DELETE | `/api/properties/{id}` | Seller (owner) |
| Properties | PATCH | `/api/properties/{id}/availability` | Seller (owner) |
| Properties | GET | `/api/properties` | Public (approved only) |
| Properties | GET | `/api/properties/{id}` | Public |
| Properties | GET | `/api/properties/search` | Public — city, location, propertyType, minPrice, maxPrice, minArea, maxArea, sortBy |
| Properties | GET | `/api/properties/my-properties` | Seller |
| Land | POST | `/api/land` | Seller |
| Land | GET | `/api/land`, `/api/land/search` | Public |
| Favorites | POST/DELETE | `/api/favorites/{propertyId}` | Buyer |
| Favorites | GET | `/api/favorites` | Buyer |
| Enquiries | POST | `/api/enquiries` | Buyer |
| Enquiries | GET | `/api/enquiries/seller`, `/api/enquiries/buyer` | Seller / Buyer |
| Enquiries | PATCH | `/api/enquiries/{id}/status` | Seller (recipient) |
| Admin | GET | `/api/admin/users` | Admin |
| Admin | DELETE | `/api/admin/users/{id}` | Admin |
| Admin | GET | `/api/admin/properties`, `/api/admin/land` | Admin |
| Admin | PATCH | `/api/admin/properties/{id}/approve` \| `/reject` | Admin |
| Admin | DELETE | `/api/admin/properties/{id}` | Admin |
| Admin | GET | `/api/admin/reports` | Admin |

Full request/response bodies are in the Postman collection.

## 4. PostgreSQL Setup

```sql
CREATE DATABASE propertyhub;
```

Then edit `propertyhub-backend/src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/propertyhub
spring.datasource.username=postgres
spring.datasource.password=YOUR_PASSWORD
```

## 5. Running the Backend

```bash
cd propertyhub-backend
mvn spring-boot:run
```

The API starts on `http://localhost:8080`. Hibernate will create all tables on
first run. To seed an admin account, run the `INSERT` at the bottom of
`database/propertyhub_schema.sql` (login: `admin@propertyhub.com` / `Admin@123`),
or just register a user with role `ADMIN` via `/api/auth/register`.

## 6. Running the Frontend

```bash
cd propertyhub-frontend
npm install
npm start
```

The app starts on `http://localhost:3000` and talks to the backend at
`http://localhost:8080/api` (configurable via `REACT_APP_API_URL` — copy
`.env.example` to `.env` to override it).

## 7. Testing APIs in Postman

1. Import `propertyhub-backend/postman/PropertyHub.postman_collection.json`.
2. Run **Auth → Register** (or **Login**) — copy the `token` from the response.
3. Set the collection variable `token` to that JWT.
4. All other requests already send `Authorization: Bearer {{token}}` automatically.
5. Set `propertyId` after creating/viewing a property, for the requests that need it.

## 8. Default Login Flow

- Register as **SELLER** → add a property or land listing → it starts as `PENDING`.
- Register as **ADMIN** (or use the seeded admin) → approve the listing from the
  Admin dashboard → it becomes visible to buyers.
- Register as **BUYER** → browse `/properties` or `/land` → open a listing → call,
  WhatsApp, or send an enquiry to the seller directly.

## 9. Known Simplifications (by design, for a beginner-friendly scope)

- Property images are stored as a list of URL strings (`images: []`), not file
  uploads — paste any image URL when adding a listing. Wiring real file upload
  is a small addition to `PropertyController` + a static file-serving config if
  you want it later.
- Editing an existing property currently uses the same form as "Add Property";
  a dedicated pre-filled edit screen can be added by extending `PropertyForm.js`
  to accept an `existingProperty` prop and calling `updateProperty` instead.
- Editing a property automatically resets its status back to `PENDING` for
  re-approval, per the "only approved properties are public" rule.
