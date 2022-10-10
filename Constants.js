/*
 * Copyright (c) 2025-2026.  atagon GmbH.  All rights reserved.
 *
 * This file is part of the atagon codebase and may not be copied,
 *  distributed, or modified without explicit written permission from
 * atagon GmbH. https://www.atagon.com
 */

export const backendURL = (typeof process !== "undefined" ? process.env?.BACKEND_URL : null) ?? "https://api.cloud.atagon.com"// "http://master.atagon.io" // http://127.0.0.1:3003
export const frontendURL = (typeof process !== "undefined" ? process.env?.FRONTEND_URL : null) ?? "https://cloud.atagon.com"// "http://master.atagon.io"


// BACKEND_URL=http://127.0.0.1:3003 cloud d
