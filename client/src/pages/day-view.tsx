import { useParams } from "wouter";
import { Redirect } from "wouter";

export default function DayView() {
  const params = useParams<{ dayNumber: string }>();
  return <Redirect to={`/dashboard/${params.dayNumber || "1"}`} />;
}
