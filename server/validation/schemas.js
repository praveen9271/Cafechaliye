const { z } = require("zod");

const cleanText = (min, max, label) =>
  z.string().trim().min(min, `${label} is required`).max(max, `${label} is too long`);

const idParams = z.object({ id: z.string().min(1, "Invalid identifier") });

const authBody = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(128),
});

const schemas = {
  login: z.object({ body: authBody }),
  register: z.object({
    body: authBody.extend({
      name: cleanText(2, 80, "Name"),
      password: z.string().min(8).max(128),
    }),
  }),
  menuCreate: z.object({
    body: z.object({
      slug: z.string().trim().toLowerCase().regex(/^[a-z0-9-]+$/).max(100),
      name: cleanText(2, 120, "Name"),
      description: cleanText(2, 500, "Description"),
      category: cleanText(2, 80, "Category"),
      price: z.coerce.number().nonnegative().max(100000),
      image: z.string().trim().max(500).optional().default(""),
      imageCell: z.coerce.number().int().nonnegative().optional(),
      imageGrid: z.array(z.coerce.number().int().positive()).length(2).optional(),
      popular: z.boolean().optional().default(false),
      available: z.boolean().optional().default(true),
    }).strict(),
  }),
  menuUpdate: z.object({
    params: idParams,
    body: z.object({
      name: cleanText(2, 120, "Name").optional(),
      description: cleanText(2, 500, "Description").optional(),
      category: cleanText(2, 80, "Category").optional(),
      price: z.coerce.number().nonnegative().max(100000).optional(),
      image: z.string().trim().max(500).optional(),
      imageCell: z.coerce.number().int().nonnegative().optional(),
      imageGrid: z.array(z.coerce.number().int().positive()).length(2).optional(),
      popular: z.boolean().optional(),
      available: z.boolean().optional(),
    }).strict().refine((body) => Object.keys(body).length > 0, "At least one field is required"),
  }),
  id: z.object({ params: idParams }),
  orderCreate: z.object({
    body: z.object({
      customerName: cleanText(2, 80, "Customer name"),
      phone: z.string().trim().regex(/^\+?[0-9 ()-]{7,20}$/, "Invalid phone number"),
      address: z.string().trim().max(300).optional().default(""),
      note: z.string().trim().max(500).optional().default(""),
      orderType: z.enum(["delivery", "pickup"]),
      items: z.array(z.object({
        id: z.string().trim().min(1).max(100),
        quantity: z.coerce.number().int().positive().max(50),
      }).optional().default({}) ).min(1).max(50),
    }).superRefine((body, ctx) => {
      if (body.orderType === "delivery" && !body.address) {
        ctx.addIssue({ code: "custom", path: ["address"], message: "Address is required for delivery" });
      }
    }),
  }),
  orderStatus: z.object({
    params: idParams,
    body: z.object({ status: z.enum(["Pending", "Preparing", "Completed", "Cancelled"]) }).strict(),
  }),
  wasteCreate: z.object({
    body: z.object({
      itemName: cleanText(2, 120, "Item name"),
      quantity: z.coerce.number().positive().max(100000),
      reason: cleanText(2, 300, "Reason"),
    }).strict(),
  }),
  inventoryCreate: z.object({
    body: z.object({
      name: cleanText(2, 120, "Item name"),
      stock: z.coerce.number().nonnegative().max(1000000),
      threshold: z.coerce.number().nonnegative().max(1000000),
      unit: cleanText(1, 30, "Unit").default("units"),
      linkedMenuItem: z.string().regex(/^[a-f\d]{24}$/i).nullable().optional(),
    }).strict(),
  }),
  inventoryUpdate: z.object({
    params: idParams,
    body: z.object({
      name: cleanText(2, 120, "Item name").optional(),
      stock: z.coerce.number().nonnegative().max(1000000).optional(),
      threshold: z.coerce.number().nonnegative().max(1000000).optional(),
      unit: cleanText(1, 30, "Unit").optional(),
      linkedMenuItem: z.string().regex(/^[a-f\d]{24}$/i).nullable().optional(),
    }).strict().refine((body) => Object.keys(body).length > 0, "At least one field is required"),
  }),
};

module.exports = schemas;