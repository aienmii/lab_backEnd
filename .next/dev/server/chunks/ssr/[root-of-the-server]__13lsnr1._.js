module.exports = [
"[externals]/node:fs/promises [external] (node:fs/promises, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:fs/promises", () => require("node:fs/promises"));

module.exports = mod;
}),
"[externals]/node:path [external] (node:path, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:path", () => require("node:path"));

module.exports = mod;
}),
"[project]/app/product-list/page.tsx [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ProductListPage,
    "metadata",
    ()=>metadata
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.react-server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$products$2f$ProductList$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/products/ProductList.tsx [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$criteria$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/products/criteria.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$repository$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/products/repository.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/products/types.ts [app-rsc] (ecmascript)");
;
;
;
;
;
;
;
const metadata = {
    title: "Katalog produktów"
};
async function ProductListPage({ searchParams }) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["connection"])();
    const { criteria, warnings } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$criteria$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["parseCatalogSearchParams"])(await searchParams);
    const products = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$repository$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["productRepository"].getProducts({
        ...criteria.type === "all" ? {} : {
            type: criteria.type
        },
        stock: criteria.stock,
        sort: criteria.sort
    });
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                className: "catalog-filters rounded-xl border border-slate-200 bg-white p-4 shadow-sm",
                method: "get",
                "aria-label": "Filtry katalogu",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                        children: [
                            "Kategoria",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                name: "type",
                                defaultValue: criteria.type,
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "all",
                                        children: "Wszystkie"
                                    }, void 0, false, {
                                        fileName: "[project]/app/product-list/page.tsx",
                                        lineNumber: 33,
                                        columnNumber: 13
                                    }, this),
                                    Object.entries(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["PRODUCT_TYPE_LABELS"]).map(([value, label])=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: value,
                                            children: label
                                        }, value, false, {
                                            fileName: "[project]/app/product-list/page.tsx",
                                            lineNumber: 35,
                                            columnNumber: 15
                                        }, this))
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/product-list/page.tsx",
                                lineNumber: 32,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/product-list/page.tsx",
                        lineNumber: 30,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                        children: [
                            "Dostępność",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                name: "stock",
                                defaultValue: criteria.stock,
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "all",
                                        children: "Wszystkie"
                                    }, void 0, false, {
                                        fileName: "[project]/app/product-list/page.tsx",
                                        lineNumber: 42,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "available",
                                        children: "Dostępne"
                                    }, void 0, false, {
                                        fileName: "[project]/app/product-list/page.tsx",
                                        lineNumber: 43,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "unavailable",
                                        children: "Niedostępne"
                                    }, void 0, false, {
                                        fileName: "[project]/app/product-list/page.tsx",
                                        lineNumber: 44,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/product-list/page.tsx",
                                lineNumber: 41,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/product-list/page.tsx",
                        lineNumber: 39,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                        children: [
                            "Kolejność",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                name: "sort",
                                defaultValue: criteria.sort,
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "name",
                                        children: "Nazwa (A–Z)"
                                    }, void 0, false, {
                                        fileName: "[project]/app/product-list/page.tsx",
                                        lineNumber: 50,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "newest",
                                        children: "Najnowsze"
                                    }, void 0, false, {
                                        fileName: "[project]/app/product-list/page.tsx",
                                        lineNumber: 51,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/product-list/page.tsx",
                                lineNumber: 49,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/product-list/page.tsx",
                        lineNumber: 47,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "submit",
                        children: "Zastosuj"
                    }, void 0, false, {
                        fileName: "[project]/app/product-list/page.tsx",
                        lineNumber: 54,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                        href: "/product-list",
                        children: "Wyczyść filtry"
                    }, void 0, false, {
                        fileName: "[project]/app/product-list/page.tsx",
                        lineNumber: 55,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/product-list/page.tsx",
                lineNumber: 29,
                columnNumber: 7
            }, this),
            warnings.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                role: "status",
                className: "filter-warning",
                children: warnings.join(" ")
            }, void 0, false, {
                fileName: "[project]/app/product-list/page.tsx",
                lineNumber: 58,
                columnNumber: 9
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "catalog-summary",
                children: [
                    "Filtry: ",
                    criteria.type === "all" ? "wszystkie kategorie" : __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["PRODUCT_TYPE_LABELS"][criteria.type],
                    ", ",
                    criteria.stock === "all" ? "każda dostępność" : criteria.stock === "available" ? "dostępne" : "niedostępne",
                    ". Liczba produktów:",
                    " ",
                    products.length,
                    "."
                ]
            }, void 0, true, {
                fileName: "[project]/app/product-list/page.tsx",
                lineNumber: 60,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$products$2f$ProductList$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                products: products
            }, void 0, false, {
                fileName: "[project]/app/product-list/page.tsx",
                lineNumber: 65,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/product-list/page.tsx",
        lineNumber: 27,
        columnNumber: 5
    }, this);
}
}),
"[project]/app/product-list/page.tsx [app-rsc] (ecmascript, Next.js Server Component)", (function(__turbopack_context__){

__turbopack_context__.n(__turbopack_context__.i("[project]/app/product-list/page.tsx [app-rsc] (ecmascript)"));
}),
"[project]/components/products/DescriptionToggle.tsx [app-rsc] (client reference proxy)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__
]);
// This file is generated by next-core EcmascriptClientReferenceModule.
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-server-dom-turbopack-server.js [app-rsc] (ecmascript)");
;
const __TURBOPACK__default__export__ = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call the default export of [project]/components/products/DescriptionToggle.tsx from the server, but it's on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/components/products/DescriptionToggle.tsx", "default");
}),
"[project]/components/products/DescriptionToggle.tsx [app-rsc] (client reference proxy) <module evaluation>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__
]);
// This file is generated by next-core EcmascriptClientReferenceModule.
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-server-dom-turbopack-server.js [app-rsc] (ecmascript)");
;
const __TURBOPACK__default__export__ = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call the default export of [project]/components/products/DescriptionToggle.tsx <module evaluation> from the server, but it's on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/components/products/DescriptionToggle.tsx <module evaluation>", "default");
}),
"[project]/components/products/DescriptionToggle.tsx [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$products$2f$DescriptionToggle$2e$tsx__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__$3c$module__evaluation$3e$__ = __turbopack_context__.i("[project]/components/products/DescriptionToggle.tsx [app-rsc] (client reference proxy) <module evaluation>");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$products$2f$DescriptionToggle$2e$tsx__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__ = __turbopack_context__.i("[project]/components/products/DescriptionToggle.tsx [app-rsc] (client reference proxy)");
;
__turbopack_context__.n(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$products$2f$DescriptionToggle$2e$tsx__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__);
}),
"[project]/components/products/ProductCard.tsx [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ProductCard
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$image$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/image.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.react-server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/format.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/products/types.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$products$2f$DescriptionToggle$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/products/DescriptionToggle.tsx [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$products$2f$products$2e$module$2e$css__$5b$app$2d$rsc$5d$__$28$css__module$29$__ = __turbopack_context__.i("[project]/components/products/products.module.css [app-rsc] (css module)");
;
;
;
;
;
;
;
function ProductCard({ product }) {
    const available = product.amount > 0;
    const category = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["PRODUCT_TYPE_LABELS"][product.type];
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("article", {
        className: __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$products$2f$products$2e$module$2e$css__$5b$app$2d$rsc$5d$__$28$css__module$29$__["default"].card,
        "aria-labelledby": `product-${product.id}`,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                href: `/product-list/${product.id}`,
                "aria-label": `Powiększ obraz produktu ${product.name}`,
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$image$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                    src: product.image,
                    alt: `Ilustracja kategorii: ${category}`,
                    width: 96,
                    height: 96,
                    className: __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$products$2f$products$2e$module$2e$css__$5b$app$2d$rsc$5d$__$28$css__module$29$__["default"].image
                }, void 0, false, {
                    fileName: "[project]/components/products/ProductCard.tsx",
                    lineNumber: 15,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/components/products/ProductCard.tsx",
                lineNumber: 14,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$products$2f$products$2e$module$2e$css__$5b$app$2d$rsc$5d$__$28$css__module$29$__["default"].body,
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                        id: `product-${product.id}`,
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$products$2f$products$2e$module$2e$css__$5b$app$2d$rsc$5d$__$28$css__module$29$__["default"].name,
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                            href: `/product-list/${product.id}`,
                            children: product.name
                        }, void 0, false, {
                            fileName: "[project]/components/products/ProductCard.tsx",
                            lineNumber: 19,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/components/products/ProductCard.tsx",
                        lineNumber: 18,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("dl", {
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$products$2f$products$2e$module$2e$css__$5b$app$2d$rsc$5d$__$28$css__module$29$__["default"].meta,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                                        children: "Kategoria"
                                    }, void 0, false, {
                                        fileName: "[project]/components/products/ProductCard.tsx",
                                        lineNumber: 23,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                                        children: category
                                    }, void 0, false, {
                                        fileName: "[project]/components/products/ProductCard.tsx",
                                        lineNumber: 24,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/products/ProductCard.tsx",
                                lineNumber: 22,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                                        children: "Cena"
                                    }, void 0, false, {
                                        fileName: "[project]/components/products/ProductCard.tsx",
                                        lineNumber: 27,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                                        className: __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$products$2f$products$2e$module$2e$css__$5b$app$2d$rsc$5d$__$28$css__module$29$__["default"].price,
                                        children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["formatPrice"])(product.price)
                                    }, void 0, false, {
                                        fileName: "[project]/components/products/ProductCard.tsx",
                                        lineNumber: 28,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/products/ProductCard.tsx",
                                lineNumber: 26,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                                        children: "Dostępność"
                                    }, void 0, false, {
                                        fileName: "[project]/components/products/ProductCard.tsx",
                                        lineNumber: 31,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                                        className: available ? __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$products$2f$products$2e$module$2e$css__$5b$app$2d$rsc$5d$__$28$css__module$29$__["default"].available : __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$products$2f$products$2e$module$2e$css__$5b$app$2d$rsc$5d$__$28$css__module$29$__["default"].unavailable,
                                        children: available ? `Dostępny (${product.amount} szt.)` : "Niedostępny"
                                    }, void 0, false, {
                                        fileName: "[project]/components/products/ProductCard.tsx",
                                        lineNumber: 32,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/products/ProductCard.tsx",
                                lineNumber: 30,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/products/ProductCard.tsx",
                        lineNumber: 21,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$products$2f$DescriptionToggle$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                        description: product.description
                    }, void 0, false, {
                        fileName: "[project]/components/products/ProductCard.tsx",
                        lineNumber: 37,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/products/ProductCard.tsx",
                lineNumber: 17,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/products/ProductCard.tsx",
        lineNumber: 13,
        columnNumber: 5
    }, this);
}
}),
"[project]/components/products/ProductList.tsx [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ProductList
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$products$2f$ProductCard$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/products/ProductCard.tsx [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$products$2f$products$2e$module$2e$css__$5b$app$2d$rsc$5d$__$28$css__module$29$__ = __turbopack_context__.i("[project]/components/products/products.module.css [app-rsc] (css module)");
;
;
;
function ProductList({ products }) {
    // An empty result is a normal state, not an exception.
    if (products.length === 0) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
            role: "status",
            className: __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$products$2f$products$2e$module$2e$css__$5b$app$2d$rsc$5d$__$28$css__module$29$__["default"].empty,
            children: "Brak produktów do wyświetlenia."
        }, void 0, false, {
            fileName: "[project]/components/products/ProductList.tsx",
            lineNumber: 9,
            columnNumber: 7
        }, this);
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
        className: __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$products$2f$products$2e$module$2e$css__$5b$app$2d$rsc$5d$__$28$css__module$29$__["default"].grid,
        children: products.map((product)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$products$2f$ProductCard$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                    product: product
                }, void 0, false, {
                    fileName: "[project]/components/products/ProductList.tsx",
                    lineNumber: 19,
                    columnNumber: 11
                }, this)
            }, product.id, false, {
                fileName: "[project]/components/products/ProductList.tsx",
                lineNumber: 18,
                columnNumber: 9
            }, this))
    }, void 0, false, {
        fileName: "[project]/components/products/ProductList.tsx",
        lineNumber: 16,
        columnNumber: 5
    }, this);
}
}),
"[project]/components/products/products.module.css [app-rsc] (css module)", ((__turbopack_context__) => {

__turbopack_context__.v({
  "available": "products-module__vrr1Xq__available",
  "body": "products-module__vrr1Xq__body",
  "card": "products-module__vrr1Xq__card",
  "description": "products-module__vrr1Xq__description",
  "empty": "products-module__vrr1Xq__empty",
  "grid": "products-module__vrr1Xq__grid",
  "image": "products-module__vrr1Xq__image",
  "meta": "products-module__vrr1Xq__meta",
  "name": "products-module__vrr1Xq__name",
  "price": "products-module__vrr1Xq__price",
  "toggle": "products-module__vrr1Xq__toggle",
  "unavailable": "products-module__vrr1Xq__unavailable",
});
}),
"[project]/lib/format.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "formatPrice",
    ()=>formatPrice
]);
const priceFormat = new Intl.NumberFormat("pl-PL", {
    style: "currency",
    currency: "PLN"
});
function formatPrice(grosze) {
    return priceFormat.format(grosze / 100);
}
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
"[project]/lib/products/criteria.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "parseCatalogSearchParams",
    ()=>parseCatalogSearchParams,
    "parseProductCriteria",
    ()=>parseProductCriteria
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/products/types.ts [app-rsc] (ecmascript)");
;
const ALLOWED_PARAMS = [
    "type",
    "stock",
    "sort"
];
function parseCatalogSearchParams(params) {
    const warnings = [];
    const read = (key)=>{
        const value = params[key];
        if (Array.isArray(value) || value === "") {
            warnings.push(`Pominięto błędne ustawienie „${key}”.`);
            return undefined;
        }
        return value;
    };
    const typeValue = read("type");
    const stockValue = read("stock");
    const sortValue = read("sort");
    const type = typeValue && __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["PRODUCT_TYPES"].includes(typeValue) ? typeValue : typeValue === undefined ? "all" : (warnings.push("Pominięto błędne ustawienie „type”."), "all");
    const stock = stockValue && __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["STOCK_FILTERS"].includes(stockValue) ? stockValue : stockValue === undefined ? "all" : (warnings.push("Pominięto błędne ustawienie „stock”."), "all");
    const sort = sortValue && __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["PRODUCT_SORTS"].includes(sortValue) ? sortValue : sortValue === undefined ? "name" : (warnings.push("Pominięto błędne ustawienie „sort”."), "name");
    return {
        criteria: {
            type,
            stock,
            sort
        },
        warnings
    };
}
function parseProductCriteria(params) {
    const errors = [];
    const criteria = {};
    for (const key of new Set(params.keys())){
        if (!ALLOWED_PARAMS.includes(key)) {
            errors.push(`Unknown parameter "${key}". Allowed: ${ALLOWED_PARAMS.join(", ")}.`);
        } else if (params.getAll(key).length > 1) {
            errors.push(`Parameter "${key}" may appear only once.`);
        }
    }
    const type = params.get("type");
    if (type !== null) {
        if (__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["PRODUCT_TYPES"].includes(type)) criteria.type = type;
        else errors.push(`Invalid "type": expected one of ${__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["PRODUCT_TYPES"].join(", ")}.`);
    }
    const stock = params.get("stock");
    if (stock !== null) {
        if (__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["STOCK_FILTERS"].includes(stock)) criteria.stock = stock;
        else errors.push(`Invalid "stock": expected one of ${__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["STOCK_FILTERS"].join(", ")}.`);
    }
    const sort = params.get("sort");
    if (sort !== null) {
        if (__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["PRODUCT_SORTS"].includes(sort)) criteria.sort = sort;
        else errors.push(`Invalid "sort": expected one of ${__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$products$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["PRODUCT_SORTS"].join(", ")}.`);
    }
    return errors.length > 0 ? {
        ok: false,
        errors
    } : {
        ok: true,
        criteria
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

//# sourceMappingURL=%5Broot-of-the-server%5D__13lsnr1._.js.map