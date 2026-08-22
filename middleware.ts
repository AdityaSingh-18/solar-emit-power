import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    const token = request.cookies.get("token")?.value;
    const role = request.cookies.get("role")?.value;
    const planStatus = request.cookies.get("plan_status")?.value;

    // ==========================================
    // SINGLE LOGIN PAGE
    // ==========================================
    if (pathname === "/Elogin") {
        // Already logged in as Admin
        if (token && role === "admin") {
            return NextResponse.redirect(
                new URL("/Admin", request.url)
            );
        }

        // Already logged in as Emitr
        if (token && role === "emitr") {
            return NextResponse.redirect(
                new URL("/Emitr", request.url)
            );
        }

        // Already logged in as Manager
        if (token && role === "manager") {
            return NextResponse.redirect(
                new URL("/Manager", request.url)
            );
        }

        return NextResponse.next();
    }

    // ==========================================
    // ADMIN ROUTES
    // ==========================================
    if (pathname.startsWith("/Admin")) {
        if (!token) {
            return NextResponse.redirect(
                new URL("/Elogin", request.url)
            );
        }

        if (role !== "admin") {
            if (role === "emitr") {
                return NextResponse.redirect(
                    new URL("/Emitr", request.url)
                );
            }

            if (role === "manager") {
                return NextResponse.redirect(
                    new URL("/Manager", request.url)
                );
            }

            return NextResponse.redirect(
                new URL("/Elogin", request.url)
            );
        }

        return NextResponse.next();
    }

    // ==========================================
    // EMITR ROUTES
    // ==========================================
    if (pathname.startsWith("/Emitr")) {
        if (!token) {
            return NextResponse.redirect(
                new URL("/Elogin", request.url)
            );
        }

        if (role !== "emitr") {
            if (role === "admin") {
                return NextResponse.redirect(
                    new URL("/Admin", request.url)
                );
            }

            if (role === "manager") {
                return NextResponse.redirect(
                    new URL("/Manager", request.url)
                );
            }

            return NextResponse.redirect(
                new URL("/Elogin", request.url)
            );
        }

        // ======================================
        // EMITR PLAN STATUS
        // ======================================
        if (planStatus !== "active") {
            const allowedPaths = [
                "/Emitr",
                "/Emitr/Setting",
            ];

            if (!allowedPaths.includes(pathname)) {
                return NextResponse.redirect(
                    new URL("/Emitr", request.url)
                );
            }
        }

        return NextResponse.next();
    }

    // ==========================================
    // MANAGER ROUTES
    // ==========================================
    if (pathname.startsWith("/Manager")) {
        if (!token) {
            return NextResponse.redirect(
                new URL("/Elogin", request.url)
            );
        }

        if (role !== "manager") {
            if (role === "admin") {
                return NextResponse.redirect(
                    new URL("/Admin", request.url)
                );
            }

            if (role === "emitr") {
                return NextResponse.redirect(
                    new URL("/Emitr", request.url)
                );
            }

            return NextResponse.redirect(
                new URL("/Elogin", request.url)
            );
        }

        return NextResponse.next();
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/Elogin",
        "/Admin/:path*",
        "/Emitr/:path*",
        "/Manager/:path*",
    ],
};