import { useState, type ComponentProps } from "react";
import { ExternalDispatch } from "@/features/delivery/components/ExternalDispatch";
import { HandoffDialog } from "./HandoffDialog";
import { BulkHandoffDialog } from "./BulkHandoffDialog";

type DispatchProps = ComponentProps<typeof HandoffDialog> | ComponentProps<typeof BulkHandoffDialog>;

export function DispatchDialog(props: DispatchProps) {
  const [advanced, setAdvanced] = useState(false);
  if (!props.kinds.includes("carrier") || advanced) {
    return "orders" in props ? <BulkHandoffDialog {...props} /> : <HandoffDialog {...props} />;
  }
  const numbers = "orders" in props ? props.orders.map((order) => order.orderNumber) : [props.order.orderNumber];
  return <ExternalDispatch numbers={numbers} onClose={props.onClose} onDone={props.onDone} onAdvanced={() => setAdvanced(true)} />;
}
