module {
  public type UserProfile = {
    name : Text;
    weightKg : Float;
    heightCm : Float;
    createdAt : Int;
    updatedAt : Int;
  };

  public type ProfileResult = {
    #ok : UserProfile;
    #notFound;
  };
};
