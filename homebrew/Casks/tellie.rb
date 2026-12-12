cask "tellie" do
  version "1.7.6"
  sha256 "b0986f06853bb3696c3c0baf0d887692662108af61b2aeb82a09bdf5e09a9775"

  url "https://tellieapp.com/Tellie-#{version}.dmg"
  name "Tellie"
  desc "Voice-following teleprompter in the notch"
  homepage "https://tellieapp.com/?via=mkt-brew"

  livecheck do
    url "https://tellieapp.com/appcast.xml"
    strategy :sparkle, &:short_version
  end

  auto_updates true
  depends_on macos: :sonoma

  app "Tellie.app"

  zap trash: [
    "~/Library/Application Support/Tellie",
    "~/Library/Caches/io.skytech.Tellie",
    "~/Library/HTTPStorages/io.skytech.Tellie",
    "~/Library/Preferences/io.skytech.Tellie.plist",
    "~/Library/WebKit/io.skytech.Tellie",
  ]
end
