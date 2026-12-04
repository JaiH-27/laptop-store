// sample products used by the page tests (same as the seeded data in PocketBase)
export const mockProducts = [
  { id: "d1", brand: "Dell", model: "XPS 13", price: 1199, description: "13.4 inch ultrabook" },
  { id: "d2", brand: "Dell", model: "Inspiron 15", price: 649, description: "Everyday laptop" },
  { id: "d3", brand: "Dell", model: "Latitude 5450", price: 1049, description: "Business laptop" },
  { id: "d4", brand: "Dell", model: "Alienware m16", price: 1999, description: "Gaming laptop" },
  { id: "l1", brand: "Lenovo", model: "ThinkPad X1 Carbon", price: 1599, description: "Business laptop" },
  { id: "l2", brand: "Lenovo", model: "IdeaPad Slim 5", price: 699, description: "Slim laptop" },
  { id: "l3", brand: "Lenovo", model: "Legion 5", price: 1299, description: "Gaming laptop" },
  { id: "l4", brand: "Lenovo", model: "Yoga 7i", price: 949, description: "2-in-1 laptop" },
  { id: "a1", brand: "Acer", model: "Aspire 5", price: 549, description: "Budget laptop" },
  { id: "a2", brand: "Acer", model: "Swift Go 14", price: 849, description: "OLED laptop" },
];

// helper to fake a fetch() response
export function mockResponse(body: unknown, ok = true, status = 200) {
  return Promise.resolve({ ok, status, json: () => Promise.resolve(body) } as Response);
}

// the different kinds of input strings we test the form fields with
export const edgeCaseInputs: [string, string][] = [
  ["short", "A"],
  ["long", "X".repeat(500)],
  ["numbers only", "1234567890"],
  ["normal string", "ThinkPad T14"],
  ["wildcards", "*%?_"],
  ["special characters", "!@#$%^&*()[]{};:'\",.<>/?\\|`~"],
  ["SQL injection", "'; DROP TABLE products; --"],
  ["HTML/script tag", "<script>alert('x')</script>"],
  ["emoji / unicode", "💻 Lāptop Ünïcødé 笔记本"],
  ["whitespace only", "     "],
];
