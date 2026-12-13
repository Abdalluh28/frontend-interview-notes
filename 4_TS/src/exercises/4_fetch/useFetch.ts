import { useEffect, useState } from "react";

type Idle = { status: "idle" };
type Loading = { status: "loading" };
type Success<T> = { status: "success"; data: T };
type ErrorState = { status: "error"; message: string };

type FetchState<T> = Idle | Loading | Success<T> | ErrorState;

export const useFetch = <T>(url: string) => {
    const [state, setState] = useState<FetchState<T>>({ status: "idle" });

    useEffect(() => {
        const fetchData = async () => {
            setState({ status: "loading" });

            try {
                const response = await fetch(url);

                if (!response.ok) {
                    throw new Error("Network response was not ok");
                }

                const data = (await response.json()) as T;
                setState({ status: "success", data });
            } catch (error) {
                if (error instanceof Error) {
                    setState({ status: "error", message: error.message });
                } else {
                    setState({
                        status: "error",
                        message: "Something went wrong",
                    });
                }
            }
        };

        fetchData();
    }, [url]);

    return state;
};
