import passport from "passport";
import { Strategy as JwtStrategy, ExtractJwt } from "passport-jwt";
import { getUserById } from "../models/userModel.js";
import { loadJWTKeys } from "./jwt.js";

const { publicKey } = await loadJWTKeys();

const options = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: publicKey,
  algorithms: ["RS256"],
};

passport.use(
  new JwtStrategy(options, async (jwt_payload, done) => {
    try {
      const user = await getUserById(jwt_payload.id);

      if (!user) {
        return done(null, false);
      }

      return done(null, user);
    } catch (err) {
      return done(err, false);
    }
  }),
);

export default passport;
