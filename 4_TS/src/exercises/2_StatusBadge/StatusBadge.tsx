type StatusValue = "idle" | "loading" | "success" | "error";

type IdleState = { status: "idle" };
type LoadingState = { status: "loading" };
type SuccessState = { status: "success" };
type ErrorState = { status: "error"; message: string };

type Props = IdleState | LoadingState | SuccessState | ErrorState;

type StatusConfig = {
    label: string;
    color: string;
};

const StatusMap = {
    idle: { label: "Idle", color: "gray" },
    loading: { label: "Loading", color: "blue" },
    success: { label: "Success", color: "green" },
    error: { label: "Error", color: "red" },
} satisfies Record<StatusValue, StatusConfig>;

const StatusBadge = (props: Props) => {
    return (
        <div>
            <span style={{ color: StatusMap[props.status].color }}>
                {StatusMap[props.status].label}
                {props.status === "error" && `: ${props.message}`}
            </span>
        </div>
    );
};

export default StatusBadge;
