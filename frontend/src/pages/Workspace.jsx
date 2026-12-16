import { useSelector } from "react-redux";
import BrandLogo from "../components/BrandLogo";

export default function Workspace() {
  const user = useSelector((state) => state.user.user);

  console.log("this is ", user);

  return (
    <main className="w-full h-screen ">
      <header>
        {" "}
        logo + credit icon + profile image + email + name when hover it + logout
        + fetch the logout API + loading state + icon for UI UX better 1 button
        when hover can show .create agent . my agents . integrations
      </header>
      <section></section>

      <footer></footer>
    </main>
  );
}
