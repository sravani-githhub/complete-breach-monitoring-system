import jwt from "jsonwebtoken";

export const isAuth = (req, res, next) => {
    // 1. Get the Authorization header
    const authHeader = req.headers.authorization;

    // 2. Check if header exists and starts with "Bearer "
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "No token provided" });
    }

    // 3. Extract the actual token string (the part after "Bearer ")
    const token = authHeader.split(" ")[1];

    try {
        // 4. Verify the token using your project secret
        const decoded = jwt.verify(token, "MY_PROJECT_SECRET");
        
        // 5. Attach the decoded user data to the request object
        req.user = decoded;
        
        // 6. Move to the next function/route
        next();
    } catch (error) {
        // 7. If verification fails, return the "Invalid" message you saw in your screenshot
        return res.status(401).json({ message: "Token is not valid" });
    }
};