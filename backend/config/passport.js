const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const FacebookStrategy = require('passport-facebook').Strategy;
const User = require('../models/User');

// Google OAuth Strategy
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: '/api/auth/google/callback',
    scope: ['profile', 'email']
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      // Check if user already exists with this Google ID
      let user = await User.findOne({ googleId: profile.id });

      if (user) {
        return done(null, user);
      }

      // Check if user exists with same email
      const existingUser = await User.findOne({ email: profile.emails[0].value });

      if (existingUser) {
        // Link Google account to existing user
        existingUser.googleId = profile.id;
        if (!existingUser.avatar && profile.photos[0]) {
          existingUser.avatar = profile.photos[0].value;
        }
        await existingUser.save();
        return done(null, existingUser);
      }

      // Create new user
      user = await User.create({
        googleId: profile.id,
        email: profile.emails[0].value,
        name: profile.displayName,
        avatar: profile.photos[0]?.value || ''
      });

      done(null, user);
    } catch (error) {
      done(error, null);
    }
  }));
}

// Facebook OAuth Strategy
if (process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET) {
  passport.use(new FacebookStrategy({
    clientID: process.env.FACEBOOK_APP_ID,
    clientSecret: process.env.FACEBOOK_APP_SECRET,
    callbackURL: '/api/auth/facebook/callback',
    profileFields: ['id', 'emails', 'name', 'displayName', 'photos']
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      // Check if user already exists with this Facebook ID
      let user = await User.findOne({ facebookId: profile.id });

      if (user) {
        return done(null, user);
      }

      // Get email from profile
      const email = profile.emails && profile.emails[0] ? profile.emails[0].value : null;

      if (email) {
        // Check if user exists with same email
        const existingUser = await User.findOne({ email });

        if (existingUser) {
          // Link Facebook account to existing user
          existingUser.facebookId = profile.id;
          if (!existingUser.avatar && profile.photos[0]) {
            existingUser.avatar = profile.photos[0].value;
          }
          await existingUser.save();
          return done(null, existingUser);
        }
      }

      // Create new user
      user = await User.create({
        facebookId: profile.id,
        email: email || `fb_${profile.id}@facebook.com`,
        name: profile.displayName,
        avatar: profile.photos[0]?.value || ''
      });

      done(null, user);
    } catch (error) {
      done(error, null);
    }
  }));
}

module.exports = passport;
