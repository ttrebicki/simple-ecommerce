import { Message } from "@/ui/reusable/Message";

export const EmptyCart = () => (
  <>
    <h1>{"Your cart is empty"}</h1>
    <Message
      text={"Add something you like and it will show up here."}
      href={"/"}
      action={"Browse products"}
    />
  </>
);
