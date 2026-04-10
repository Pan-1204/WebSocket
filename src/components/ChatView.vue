<template>
  <div>
    <h2>Chat Online</h2>

    <!-- BÀI 1: nhập tên -->
    <input v-model="sender" placeholder="Tên của bạn" />

    <!-- BÀI 1: connect / disconnect -->
    <button @click="connect" :disabled="connected">Connect</button>
    <button @click="disconnect" :disabled="!connected">Disconnect</button>

    <br /><br />

    <!-- BÀI 1: nhập tin nhắn -->
    <input v-model="message" placeholder="Nhập tin nhắn..." />

    <!-- BÀI 1: gửi tin -->
    <button @click="sendMessage" :disabled="!connected">Send</button>

    <hr />

    <!-- BÀI 1: danh sách tin nhắn -->
    <h3>Tin nhắn:</h3>
    <ul>
      <li v-for="(msg, index) in messages" :key="index">
        {{ msg.sender }}: {{ msg.content }}
      </li>
    </ul>

    <hr />

    <!-- ========================= -->
    <!-- BÀI 2: danh sách user online -->
    <!-- ========================= -->
    <h3>Users Online:</h3>
    <ul>
      <li v-for="(user, index) in onlineUsers" :key="index">
        {{ user }}
      </li>
    </ul>

  </div>
</template>

<script>
import SockJS from 'sockjs-client/dist/sockjs';
import Stomp from 'stompjs';

export default {
  data() {
    return {
      stompClient: null,

      // BÀI 1
      connected: false,
      sender: '',
      message: '',
      messages: [],

      // BÀI 2
      onlineUsers: []
    };
  },

  methods: {

    /*
     * =========================
     * BÀI 1: CONNECT SERVER
     * =========================
     */
    connect() {

      // kiểm tra nhập tên trước
      if (!this.sender.trim()) {
        alert("Vui lòng nhập tên!");
        return;
      }

      const socket = new SockJS('http://localhost:8080/ws');
      this.stompClient = Stomp.over(socket);

      this.stompClient.connect({}, () => {
        this.connected = true;

        /*
         * BÀI 1:
         * subscribe nhận dữ liệu từ server
         */
        this.stompClient.subscribe('/topic/public', (msg) => {

          const receivedMessage = JSON.parse(msg.body);

          /*
           * =========================
           * BÀI 2: JOIN / LEAVE
           * cập nhật danh sách online users
           * =========================
           */
          if (
              receivedMessage.type === "JOIN" ||
              receivedMessage.type === "LEAVE"
          ) {
            this.onlineUsers = receivedMessage.userList || [];
          }

          /*
           * =========================
           * BÀI 1: CHAT MESSAGE
           * =========================
           */
          if (receivedMessage.type === "CHAT") {
            this.messages.push(receivedMessage);
          }
        });

        /*
         * =========================
         * BÀI 2:
         * gửi username lên server sau khi connect
         * =========================
         */
        this.stompClient.send(
            "/app/username",
            {},
            JSON.stringify({
              sender: this.sender
            })
        );
      });
    },



    /*
     * =========================
     * BÀI 1: DISCONNECT
     * =========================
     */
    disconnect() {
      if (this.stompClient) {
        this.stompClient.disconnect();
      }

      this.connected = false;
    },



    /*
     * =========================
     * BÀI 1: SEND MESSAGE
     * =========================
     */
    sendMessage() {

      if (!this.message.trim()) {
        alert("Nhập nội dung tin nhắn!");
        return;
      }

      const chatMessage = {
        sender: this.sender,
        content: this.message,
        type: "CHAT"
      };

      this.stompClient.send(
          "/app/chat.send",
          {},
          JSON.stringify(chatMessage)
      );

      this.message = '';
    }
  }
};
</script>