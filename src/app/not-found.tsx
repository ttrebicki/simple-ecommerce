import { Main } from "@/ui/layout/Main";
import { Message } from "@/ui/reusable/Message";

export default function NotFound() {
  return (
    <Main>
      <h1>{"Page not found"}</h1>
      <Message
        text={"The page may have moved or never existed."}
        href={"/"}
        action={"Back to shop"}
      />
    </Main>
  );
}
