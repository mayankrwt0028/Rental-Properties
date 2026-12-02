import {
  defineContract,
  enumType,
  member,
} from "@prisma/orm-postgres/contract-builder";

const pgText = { codecId: "pg/text@1" } as const;

// ENUMS

const UserRole = enumType(
  "UserRole",
  pgText,
  member("PropertyOwner", "PROPERTY_OWNER"),
  member("Tenant", "TENANT"),
);

const PropertyType = enumType(
  "PropertyType",
  pgText,
  member("Apartment", "APARTMENT"),
  member("House", "HOUSE"),
  member("Commercial", "COMMERCIAL"),
);

const PropertyStatus = enumType(
  "PropertyStatus",
  pgText,
  member("Available", "AVAILABLE"),
  member("Rented", "RENTED"),
  member("Inactive", "INACTIVE"),
);

const InquiryStatus = enumType(
  "InquiryStatus",
  pgText,
  member("New", "NEW"),
  member("Contacted", "CONTACTED"),
  member("Closed", "CLOSED"),
);

const BookingStatus = enumType(
  "BookingStatus",
  pgText,
  member("Pending", "PENDING"),
  member("Confirmed", "CONFIRMED"),
  member("Cancelled", "CANCELLED"),
);

export const contract = defineContract(
  {
    foreignKeyDefaults: {
      constraint: true,
      index: true,
    },
  },
  ({ field, model, rel, gen, type }) => {
    const User = model("User", {
      fields: {
        id: field.column(type.Uuid()).id().onCreate(gen.uuid(7)),
        name: field.column(type.String()),
        email: field.column(type.String()).unique(),
        passwordHash: field.column(type.String()),
        phone: field.column(type.String()).optional(),
        role: field.namedType(UserRole),

        createdAt: field.column(type.temporal.CreatedAt()),
        updatedAt: field.column(type.temporal.UpdatedAt()),
      },
    });

    const Property = model("Property", {
      fields: {
        id: field.column(type.Uuid()).id().onCreate(gen.uuid(7)),
        ownerId: field.column(type.Uuid()),
        name: field.column(type.String()),
        address: field.column(type.String()),
        type: field.namedType(PropertyType),
        monthlyRent: field.column(type.Decimal({ precision: 10, scale: 2 })),
        description: field.column(type.String()).optional(),
        imageUrl: field.column(type.String()).optional(),
        cloudinaryPublicId: field.column(type.String()).optional(),

        status: field
          .namedType(PropertyStatus)
          .default(PropertyStatus.members.Available),

        createdAt: field.column(type.temporal.CreatedAt()),
        updatedAt: field.column(type.temporal.UpdatedAt()),
      },
    });

    const TenantInquiry = model("TenantInquiry", {
      fields: {
        id: field.column(type.Uuid()).id().onCreate(gen.uuid(7)),
        propertyId: field.column(type.Uuid()),
        tenantId: field.column(type.Uuid()),
        message: field.column(type.String()).optional(),

        status: field
          .namedType(InquiryStatus)
          .default(InquiryStatus.members.New),

        createdAt: field.column(type.temporal.CreatedAt()),
        updatedAt: field.column(type.temporal.UpdatedAt()),
      },
    });

    const Booking = model("Booking", {
      fields: {
        id: field.column(type.Uuid()).id().onCreate(gen.uuid(7)),
        propertyId: field.column(type.Uuid()),
        tenantId: field.column(type.Uuid()),
        amount: field.column(type.Decimal({ precision: 10, scale: 2 })),
        status: field
          .namedType(BookingStatus)
          .default(BookingStatus.members.Pending),
        createdAt: field.column(type.temporal.CreatedAt()),
        updatedAt: field.column(type.temporal.UpdatedAt()),
      },
    });

    return {
      enums: {
        UserRole,
        PropertyType,
        PropertyStatus,
        InquiryStatus,
        BookingStatus,
      },

      models: {
        User: User.relations({
          properties: rel.hasMany(Property, {
            by: "ownerId",
          }),
          inquiries: rel.hasMany(TenantInquiry, {
            by: "tenantId",
          }),
          bookings: rel.hasMany(Booking, {
            by: "tenantId",
          }),
        }).sql({
          table: "users",
        }),

        Property: Property.relations({
          owner: rel
            .belongsTo(User, {
              from: "ownerId",
              to: "id",
            })
            .sql({
              fk: {
                name: "properties_ownerId_fkey",
              },
            }),

          inquiries: rel.hasMany(TenantInquiry, {
            by: "propertyId",
          }),

          bookings: rel.hasMany(Booking, {
            by: "propertyId",
          }),
        }).sql({
          table: "properties",
        }),

        TenantInquiry: TenantInquiry.relations({
          property: rel
            .belongsTo(Property, {
              from: "propertyId",
              to: "id",
            })
            .sql({
              fk: {
                name: "tenant_inquiries_propertyId_fkey",
                onDelete: "cascade",
              },
            }),

          tenant: rel
            .belongsTo(User, {
              from: "tenantId",
              to: "id",
            })
            .sql({
              fk: {
                name: "tenant_inquiries_tenantId_fkey",
              },
            }),
        }).sql({
          table: "tenant_inquiries",
        }),
        Booking: Booking.relations({
          property: rel
            .belongsTo(Property, {
              from: "propertyId",
              to: "id",
            })
            .sql({
              fk: {
                name: "bookings_propertyId_fkey",
                onDelete: "cascade",
              },
            }),

          tenant: rel
            .belongsTo(User, {
              from: "tenantId",
              to: "id",
            })
            .sql({
              fk: {
                name: "bookings_tenantId_fkey",
              },
            }),
        }).sql({
          table: "bookings",
        }),
      },
    };
  },
);
