const config = require("./config");
const passport = require("passport");
const passportJWT = require("passport-jwt");
const User = require("./model/user");
const LocalStrategy = require("passport-local").Strategy;
const JWTStrategy = passportJWT.Strategy;
const ExtractJWT = passportJWT.ExtractJwt;

const localStrategyOpts = {
  usernameField: "email",
  passwordField: "password",
};

const localStrategyCallback = async (username, password, callback) => {
  console.log(`Attempting to authenticate user: ${username}`);
  const user = await User.findOne({
    email: username,
    enabled: true,
  }).populate("roles");
  if (user) {
    console.log(`User found: ${username}`);
    const isValid = await user.isPasswordValid(password);
    console.log(`Password valid: ${isValid}`);
    if (isValid) {
      return callback(null, user);
    }
  }
  console.log(`Authentication failed for user: ${username}`);
  return callback(null, false);
};

passport.use(
  "login",
  new LocalStrategy(localStrategyOpts, localStrategyCallback)
);

const cookieExtractor = function (req) {
  let token = null;
  // First try to get from parsed cookies (if middleware parsed them)
  if (req && req.cookies && req.cookies["token"]) {
    token = req.cookies["token"];
  }
  // If not found, try to parse from raw cookie header
  else if (req && req.headers && req.headers.cookie) {
    const cookies = req.headers.cookie.split(';');
    for (let cookie of cookies) {
      const [name, value] = cookie.trim().split('=');
      if (name === 'token') {
        token = value;
        break;
      }
    }
  }
  return token;
};

const jwtStrategyOpts = {
  jwtFromRequest: ExtractJWT.fromExtractors([
    cookieExtractor,
    ExtractJWT.fromAuthHeaderAsBearerToken(),
    ExtractJWT.fromHeader('authorization'),
    ExtractJWT.fromBodyField('token'),
    ExtractJWT.fromUrlQueryParameter('token')
  ]),
  secretOrKey: config.jwt.secret,
};

const jwtStrategyCallback = async (jwtPayload, callback) => {
  console.log(`Verifying JWT for user ID: ${jwtPayload.id}`);
  const user = await User.findOne({ _id: jwtPayload.id }).populate("roles");
  if (user) {
    console.log(`JWT verified for user: ${user.email}`);
    return callback(null, user);
  }
  console.log(`JWT verification failed for user ID: ${jwtPayload.id}`);
  return callback(null, false);
};

passport.use("jwt", new JWTStrategy(jwtStrategyOpts, jwtStrategyCallback));
