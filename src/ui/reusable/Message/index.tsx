import { ButtonLink } from "../Button";

interface IMessageProps {
  text: string;
  href: string;
  action: string;
}

/** Short text with one way forward, for empty and finished states. */
export const Message = ({ text, href, action }: IMessageProps) => (
  <div className="flex flex-col items-start gap-5">
    <p className="text-lg text-muted">{text}</p>
    <ButtonLink href={href} className="w-full md:w-auto">
      {action}
    </ButtonLink>
  </div>
);
