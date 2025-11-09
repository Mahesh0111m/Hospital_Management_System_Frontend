import { useEffect, useState } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import useAuth from "../components/store/hooks/useAuth";

const WS_ENDPOINT = "http://localhost:8080/ws";

const useNotificationListener = () => {
  const { role } = useAuth(); // Logged-in user's role
  const [notifications, setNotifications] = useState([]);
  const [hasUnread, setHasUnread] = useState(false);


  useEffect(() => {
    if (!role) return;

    const client = new Client({
      webSocketFactory: () => new SockJS(WS_ENDPOINT),
      reconnectDelay: 5000,
      debug: (str) => console.log(str),
      onConnect: () => {
        console.log(`🟢 Connected as role: ${role}`);

        client.subscribe(`/topic/notifications/${role}`, (message) => {
          try {
            const notification = JSON.parse(message.body);

            setNotifications((prev) => [notification, ...prev]);
            setHasUnread(true);
          } catch (error) {
            console.error("❌ Error parsing notification:", error);
          }
        });
      },
      onStompError: (frame) => console.error("🚨 STOMP Error:", frame),
      onDisconnect: () => console.log("🔴 Disconnected"),
    });

    client.activate();

    return () => {
      client.deactivate();
    };
  }, [role]);

  const markRead = () => setHasUnread(false);

  return { notifications, hasUnread, markRead };
}

export default useNotificationListener;
