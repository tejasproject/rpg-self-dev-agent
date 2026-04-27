import Time "mo:core/Time";
import ProfileTypes "../types/profile";

mixin (userProfile : { var value : ?ProfileTypes.UserProfile }) {
  /// Creates or updates the user profile with the given name, weight, and height.
  public func saveProfile(name : Text, weightKg : Float, heightCm : Float) : async ProfileTypes.UserProfile {
    let now = Time.now();
    let profile : ProfileTypes.UserProfile = switch (userProfile.value) {
      case (?existing) {
        { existing with name; weightKg; heightCm; updatedAt = now };
      };
      case null {
        { name; weightKg; heightCm; createdAt = now; updatedAt = now };
      };
    };
    userProfile.value := ?profile;
    profile;
  };

  /// Returns the stored user profile or #notFound if not yet set.
  public query func getProfile() : async ProfileTypes.ProfileResult {
    switch (userProfile.value) {
      case (?p) #ok(p);
      case null #notFound;
    };
  };
};
