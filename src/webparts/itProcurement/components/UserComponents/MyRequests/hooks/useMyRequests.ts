import { useEffect, useState } from "react";
import { IUserRequest } from "../../../../types/UserTypes";

import { useAppContext } from "../../../contexts/AppContext";
import { useLookupContext } from "../../../contexts/LookupContext";
import { getUsersRequests } from "../../../../services/requestQueries";
import { useError } from "../../../contexts/ErrorContext";

interface IUseMyRequests {
  refreshRequests: boolean;
}

const useMyRequests = ({ refreshRequests }: IUseMyRequests) => {
  const { sp, userDisplayEmail } = useAppContext();
  const { procurementStatuses: statuses } = useLookupContext();
  const { setError } = useError();

  const [requests, setRequests] = useState<IUserRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const getData = async () => {
    setLoading(true);

    try {
      const requestsData = await getUsersRequests(sp, userDisplayEmail);
      setRequests(requestsData ?? []);
    } catch (error) {
      console.error("Failed to load requests:", error);
      setError("Failed to load your requests. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getData();
  }, [refreshRequests]);

  return {
    loading,
    requests,
    statuses,
    refresh: getData,
  };
};

export default useMyRequests;
