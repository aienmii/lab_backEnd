module.exports = [
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/node:fs/promises [external] (node:fs/promises, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:fs/promises", () => require("node:fs/promises"));

module.exports = mod;
}),
"[externals]/node:path [external] (node:path, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:path", () => require("node:path"));

module.exports = mod;
}),
"[project]/app/favicon.ico (static in ecmascript, tag client)", ((__turbopack_context__) => {

__turbopack_context__.v("/_next/static/media/favicon.3ah5cqi103-cn.ico" + (globalThis["NEXT_CLIENT_ASSET_SUFFIX"] || ''));}),
"[project]/app/favicon.ico.mjs { IMAGE => \"[project]/app/favicon.ico (static in ecmascript, tag client)\" } [app-rsc] (structured image object, ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$favicon$2e$ico__$28$static__in__ecmascript$2c$__tag__client$29$__ = __turbopack_context__.i("[project]/app/favicon.ico (static in ecmascript, tag client)");
;
const __TURBOPACK__default__export__ = {
    src: __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$favicon$2e$ico__$28$static__in__ecmascript$2c$__tag__client$29$__["default"],
    width: 256,
    height: 249
};
}),
"[project]/app/product-list/@modal/(.)[id]/page.tsx [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ProductImageModal
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$image$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/image.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.react-server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$api$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/next/dist/api/navigation.react-server.js [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/components/navigation.react-server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$products$2f$CloseModal$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/products/CloseModal.tsx [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$repository$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/products/repository.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$route$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/products/route.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/products/types.ts [app-rsc] (ecmascript)");
;
;
;
;
;
;
;
;
async function ProductImageModal({ params }) {
    const id = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$route$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["parseProductId"])((await params).id);
    if (id === null) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["notFound"])();
    const product = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$repository$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["productRepository"].getProductById(id);
    if (product === null) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["notFound"])();
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "image-modal-backdrop",
        role: "presentation",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "image-modal",
            role: "dialog",
            "aria-modal": "true",
            "aria-labelledby": "modal-title",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$products$2f$CloseModal$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
                    fileName: "[project]/app/product-list/@modal/(.)[id]/page.tsx",
                    lineNumber: 17,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                    id: "modal-title",
                    children: product.name
                }, void 0, false, {
                    fileName: "[project]/app/product-list/@modal/(.)[id]/page.tsx",
                    lineNumber: 18,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$image$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                    src: product.image,
                    alt: `Ilustracja kategorii: ${__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["PRODUCT_TYPE_LABELS"][product.type]}`,
                    width: 640,
                    height: 640,
                    priority: true
                }, void 0, false, {
                    fileName: "[project]/app/product-list/@modal/(.)[id]/page.tsx",
                    lineNumber: 19,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                    href: `/product-list/${product.id}`,
                    children: "Otwórz pełne szczegóły"
                }, void 0, false, {
                    fileName: "[project]/app/product-list/@modal/(.)[id]/page.tsx",
                    lineNumber: 20,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/app/product-list/@modal/(.)[id]/page.tsx",
            lineNumber: 16,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/app/product-list/@modal/(.)[id]/page.tsx",
        lineNumber: 15,
        columnNumber: 5
    }, this);
}
}),
"[project]/app/product-list/@modal/(.)[id]/page.tsx [app-rsc] (ecmascript, Next.js Server Component)", (function(__turbopack_context__){

__turbopack_context__.n(__turbopack_context__.i("[project]/app/product-list/@modal/(.)[id]/page.tsx [app-rsc] (ecmascript)"));
}),
"[project]/components/products/CloseModal.tsx [app-rsc] (client reference proxy)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__
]);
// This file is generated by next-core EcmascriptClientReferenceModule.
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-server-dom-turbopack-server.js [app-rsc] (ecmascript)");
;
const __TURBOPACK__default__export__ = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call the default export of [project]/components/products/CloseModal.tsx from the server, but it's on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/components/products/CloseModal.tsx", "default");
}),
"[project]/components/products/CloseModal.tsx [app-rsc] (client reference proxy) <module evaluation>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__
]);
// This file is generated by next-core EcmascriptClientReferenceModule.
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-server-dom-turbopack-server.js [app-rsc] (ecmascript)");
;
const __TURBOPACK__default__export__ = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call the default export of [project]/components/products/CloseModal.tsx <module evaluation> from the server, but it's on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/components/products/CloseModal.tsx <module evaluation>", "default");
}),
"[project]/components/products/CloseModal.tsx [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$products$2f$CloseModal$2e$tsx__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__$3c$module__evaluation$3e$__ = __turbopack_context__.i("[project]/components/products/CloseModal.tsx [app-rsc] (client reference proxy) <module evaluation>");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$products$2f$CloseModal$2e$tsx__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__ = __turbopack_context__.i("[project]/components/products/CloseModal.tsx [app-rsc] (client reference proxy)");
;
__turbopack_context__.n(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$products$2f$CloseModal$2e$tsx__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__);
}),
"[project]/lib/products/create-repository.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "createProductRepository",
    ()=>createProductRepository
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$query$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/products/query.ts [app-rsc] (ecmascript)");
;
function createProductRepository(load) {
    return {
        async getProducts (criteria) {
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$query$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["queryProducts"])(await load(), criteria);
        },
        async getProductById (id) {
            if (!Number.isSafeInteger(id)) return null;
            const products = await load();
            return products.find((product)=>product.id === id) ?? null;
        }
    };
}
}),
"[project]/lib/products/query.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "nameSortKey",
    ()=>nameSortKey,
    "queryProducts",
    ()=>queryProducts
]);
function nameSortKey(name) {
    return name.normalize("NFC").toLowerCase().normalize("NFC");
}
function queryProducts(products, criteria = {}) {
    const { type, stock = "all", sort = "name" } = criteria;
    const filtered = products.filter((product)=>(type === undefined || product.type === type) && (stock === "all" || stock === "available" && product.amount > 0 || stock === "unavailable" && product.amount === 0));
    if (sort === "newest") {
        const keyed = filtered.map((product)=>({
                product,
                time: new Date(product.date).getTime()
            }));
        keyed.sort((a, b)=>b.time - a.time || a.product.id - b.product.id);
        return keyed.map(({ product })=>product);
    }
    // Technical UTF-8 byte order (as COLLATE "C"), independent of system collation.
    // Each key is encoded once instead of on every comparison.
    const keyed = filtered.map((product)=>({
            product,
            key: Buffer.from(nameSortKey(product.name), "utf8")
        }));
    keyed.sort((a, b)=>Buffer.compare(a.key, b.key) || a.product.id - b.product.id);
    return keyed.map(({ product })=>product);
}
}),
"[project]/lib/products/repository.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "productRepository",
    ()=>productRepository
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:fs/promises [external] (node:fs/promises, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:path [external] (node:path, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$create$2d$repository$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/products/create-repository.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$validation$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/products/validation.ts [app-rsc] (ecmascript)");
;
;
;
;
;
const DATA_FILE = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["default"].join(process.cwd(), "data", "products.json");
// Optional artificial latency (ms) for the loading experiment, e.g. PRODUCT_REPOSITORY_DELAY_MS=1500.
const DELAY_MS = Math.max(0, Number(process.env.PRODUCT_REPOSITORY_DELAY_MS) || 0);
let cache = null;
async function readProductsFile() {
    const text = await (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__["readFile"])(DATA_FILE, "utf8");
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$validation$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["validateProducts"])(JSON.parse(text));
}
function loadProducts() {
    if (!cache) {
        const pending = readProductsFile();
        cache = pending;
        // Do not cache a failure: a later retry() reads the file again.
        pending.catch(()=>{
            if (cache === pending) cache = null;
        });
    }
    if (DELAY_MS === 0) return cache;
    const data = cache;
    return new Promise((resolve)=>setTimeout(resolve, DELAY_MS)).then(()=>data);
}
const productRepository = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$create$2d$repository$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createProductRepository"])(loadProducts);
}),
"[project]/lib/products/route.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/** Validates the canonical decimal ID used by /product-list/[id]. */ __turbopack_context__.s([
    "parseProductId",
    ()=>parseProductId
]);
function parseProductId(value) {
    if (!/^(?:0|[1-9]\d*)$/.test(value)) return null;
    const id = Number(value);
    return Number.isSafeInteger(id) && id >= 1 && id <= 2_147_483_647 ? id : null;
}
}),
"[project]/lib/products/types.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// Product contract shared by the repository, views and tests.
// This file holds only types and constants, so it is safe to import anywhere.
__turbopack_context__.s([
    "PRODUCT_SORTS",
    ()=>PRODUCT_SORTS,
    "PRODUCT_TYPES",
    ()=>PRODUCT_TYPES,
    "PRODUCT_TYPE_LABELS",
    ()=>PRODUCT_TYPE_LABELS,
    "STOCK_FILTERS",
    ()=>STOCK_FILTERS
]);
const PRODUCT_TYPES = [
    "cpu",
    "gpu",
    "ram",
    "disk"
];
const STOCK_FILTERS = [
    "all",
    "available",
    "unavailable"
];
const PRODUCT_SORTS = [
    "name",
    "newest"
];
const PRODUCT_TYPE_LABELS = {
    cpu: "Procesor",
    gpu: "Karta graficzna",
    ram: "Pamięć RAM",
    disk: "Dysk"
};
}),
"[project]/lib/products/validation.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "MAX_INT32",
    ()=>MAX_INT32,
    "ProductValidationError",
    ()=>ProductValidationError,
    "isSafeText",
    ()=>isSafeText,
    "isValidUtcDate",
    ()=>isValidUtcDate,
    "validateProducts",
    ()=>validateProducts
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/products/types.ts [app-rsc] (ecmascript)");
;
const MAX_INT32 = 2147483647;
const PRODUCT_KEYS = [
    "id",
    "code",
    "name",
    "type",
    "price",
    "amount",
    "description",
    "date",
    "image"
];
const CODE_PATTERN = /^[A-Z0-9]{10}$/;
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})\.(\d{3})Z$/;
const IMAGE_PATTERN = /^\/images\/products\/[a-z0-9-]+\.(webp|png|jpg|jpeg|svg)$/;
const MAX_DESCRIPTION_LENGTH = 500;
class ProductValidationError extends Error {
    issues;
    constructor(issues){
        super(`Invalid product data (${issues.length} issue(s)): ${issues.slice(0, 5).join("; ")}`), this.issues = issues;
        this.name = "ProductValidationError";
    }
}
function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
function isIntInRange(value, min, max) {
    return Number.isSafeInteger(value) && value >= min && value <= max;
}
function isSafeText(value) {
    return typeof value === "string" && value.isWellFormed() && !value.includes("\u0000");
}
function isValidUtcDate(value) {
    if (typeof value !== "string") return false;
    const match = DATE_PATTERN.exec(value);
    if (!match) return false;
    const year = Number(match[1]);
    if (year < 1 || year > 9999) return false;
    const time = new Date(value).getTime();
    if (Number.isNaN(time)) return false;
    return new Date(time).toISOString() === value;
}
function validateProduct(value, where, issues) {
    if (!isRecord(value)) {
        issues.push(`${where}: expected an object`);
        return null;
    }
    const before = issues.length;
    for (const key of Object.keys(value)){
        if (!PRODUCT_KEYS.includes(key)) {
            issues.push(`${where}: unexpected field "${key}"`);
        }
    }
    const { id, code, name, type, price, amount, description, date, image } = value;
    if (!isIntInRange(id, 1, MAX_INT32)) issues.push(`${where}.id: integer 1..${MAX_INT32} required`);
    if (typeof code !== "string" || !CODE_PATTERN.test(code)) {
        issues.push(`${where}.code: 10 uppercase ASCII letters or digits required`);
    }
    if (!isSafeText(name) || name.trim() === "") {
        issues.push(`${where}.name: non-empty, well-formed text without U+0000 required`);
    }
    if (typeof type !== "string" || !__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["PRODUCT_TYPES"].includes(type)) {
        issues.push(`${where}.type: one of ${__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["PRODUCT_TYPES"].join(", ")} required`);
    }
    if (!isIntInRange(price, 0, MAX_INT32)) issues.push(`${where}.price: integer 0..${MAX_INT32} (grosze) required`);
    if (!isIntInRange(amount, 0, MAX_INT32)) issues.push(`${where}.amount: integer 0..${MAX_INT32} required`);
    if (!isSafeText(description) || description.length > MAX_DESCRIPTION_LENGTH) {
        issues.push(`${where}.description: well-formed text up to ${MAX_DESCRIPTION_LENGTH} characters required`);
    }
    if (!isValidUtcDate(date)) issues.push(`${where}.date: existing UTC date YYYY-MM-DDTHH:mm:ss.sssZ required`);
    if (typeof image !== "string" || !IMAGE_PATTERN.test(image)) {
        issues.push(`${where}.image: local URL under /images/products/ required`);
    }
    if (issues.length !== before) return null;
    return {
        id: id,
        code: code,
        name: name,
        type: type,
        price: price,
        amount: amount,
        description: description,
        date: date,
        image: image
    };
}
function validateProducts(data) {
    if (!Array.isArray(data)) throw new ProductValidationError([
        "root: expected an array of products"
    ]);
    const issues = [];
    const products = [];
    const ids = new Set();
    const codes = new Set();
    data.forEach((item, index)=>{
        const product = validateProduct(item, `[${index}]`, issues);
        if (!product) return;
        if (ids.has(product.id)) issues.push(`[${index}].id: duplicate id ${product.id}`);
        if (codes.has(product.code)) issues.push(`[${index}].code: duplicate code ${product.code}`);
        ids.add(product.id);
        codes.add(product.code);
        products.push(Object.freeze(product));
    });
    if (issues.length > 0) throw new ProductValidationError(issues);
    return Object.freeze(products);
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__0mzlv9f._.js.map