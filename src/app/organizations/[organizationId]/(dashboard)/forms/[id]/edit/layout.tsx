import { ReactNode } from "react";

const EditLayout = ({ children }: { children: ReactNode }) => {
  return <div className="mx-auto max-w-3xl">{children}</div>;
};

export default EditLayout;
