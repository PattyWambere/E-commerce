import swaggerJSDoc from "swagger-jsdoc";
const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "E-Commerce API",
            version: "1.0.0",
            description: "API for managing categories, products, cart, and users",
        },
        servers: [
            {
                url: "http://localhost:8008",
                description: "Local server",
            },
        ],
        components: {
            schemas: {
                Category: {
                    type: "object",
                    properties: {
                        id: {
                            type: "string",
                            format: "uuid",
                            description: "Category unique identifier"
                        },
                        name: {
                            type: "string",
                            description: "Category name",
                            example: "Electronics"
                        },
                        description: {
                            type: "string",
                            description: "Category description",
                            example: "Electronic devices"
                        }
                    },
                    required: ["id", "name"]
                },
                Product: {
                    type: "object",
                    properties: {
                        id: {
                            type: "string",
                            format: "uuid",
                            description: "Product unique identifier"
                        },
                        name: {
                            type: "string",
                            description: "Product name",
                            example: "Laptop"
                        },
                        price: {
                            type: "number",
                            description: "Product price",
                            example: 1200
                        },
                        description: {
                            type: "string",
                            description: "Product description",
                            example: "Gaming laptop"
                        },
                        categoryId: {
                            type: "string",
                            format: "uuid",
                            description: "Category ID",
                            example: "uuid-here"
                        },
                        inStock: {
                            type: "boolean",
                            description: "Product stock status",
                            example: true
                        },
                        quantity: {
                            type: "number",
                            description: "Available quantity",
                            example: 10
                        }
                    },
                    required: ["id", "name", "price", "categoryId", "inStock", "quantity"]
                },
                CartItem: {
                    type: "object",
                    properties: {
                        id: {
                            type: "string",
                            format: "uuid",
                            description: "Cart item unique identifier"
                        },
                        productId: {
                            type: "string",
                            format: "uuid",
                            description: "Product ID",
                            example: "uuid-here"
                        },
                        quantity: {
                            type: "number",
                            description: "Item quantity",
                            example: 2
                        }
                    },
                    required: ["id", "productId", "quantity"]
                },
                Cart: {
                    type: "object",
                    properties: {
                        userId: {
                            type: "string",
                            description: "User ID",
                            example: "user123"
                        },
                        items: {
                            type: "array",
                            items: {
                                $ref: "#/components/schemas/CartItem"
                            },
                            description: "Cart items"
                        }
                    },
                    required: ["userId", "items"]
                },
                Error: {
                    type: "object",
                    properties: {
                        message: {
                            type: "string",
                            description: "Error message"
                        }
                    }
                }
            },
            securitySchemes: {
                BearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                },
            },
        },
    },
    apis: [
        "./src/routes/*.ts",
        "./src/controllers/*.ts",
    ],
};
const swaggerSpec = swaggerJSDoc(options);
export { swaggerSpec };
