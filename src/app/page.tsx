import { Landing } from "@/components/landing-v2";
import { loyaltyConfig } from "@/lib/loyalty";
export default function Home() {
  return <Landing loyalty={loyaltyConfig()} />;
}
