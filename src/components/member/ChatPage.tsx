"use client";

import { RootState } from "@/app/reduxUtils/store";
import { useRouter } from "next/navigation";
import React, { useRef } from "react";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Avatar, Button, Spinner, Textarea } from "@nextui-org/react";
import useChatMessages from "@/hooks/useChatMessages";
import { insertChatMessage } from "@/app/api/chatMessagesIUD";
import useChatHeaders from "@/hooks/useChatHeaders";
import ChatHeader from "./headers/ChatHeader";
import { IoArrowBack, IoChevronBack } from "react-icons/io5";
import { BsThreeDotsVertical } from "react-icons/bs";
import { IoMdTrash } from "react-icons/io";

const ChatPage = () => {
  const user = useSelector((state: RootState) => state.user.user);
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const [currentView, setCurrentView] = useState<string>("headers");
  const [selectedConvo, setSelectedConvo] = useState<any | null>(null);
  const [messageInput, setMessageInput] = useState("");
  const rowsPerPage = 200;
  const [partnerDisplayName, setPartnerDisplayName] = useState("");

  const { chatHeaders, loadingChatHeaders, errorChatHeaders } = useChatHeaders(
    user ? user.id : ""
  );

  const [selectedChatPartnerId, setSelectedChatPartnerId] = useState<
    string | null
  >(null);

  const { chatMessages, loadingChatMessages, errorChatMessages } =
    useChatMessages(
      rowsPerPage,
      1, // currentPage
      user ? user.id : "",
      selectedChatPartnerId || ""
    );

  const handleChatHeaderClick = (partnerId: string) => {
    setSelectedChatPartnerId(partnerId);
    setCurrentView("chat");
  };

  const handleSubmit = async () => {
    if (!selectedConvo || !user) return;

    await insertChatMessage({
      message: messageInput,
      sender_id: user.id,
      receiver_id:
        selectedConvo.receiver_id === user.id
          ? selectedConvo.sender_id
          : selectedConvo.receiver_id,
    });
    setMessageInput("");
  };

  // partnerName
  useEffect(() => {
    if (selectedConvo) {
      const partnerDisplayName =
        selectedConvo.sender_id !== user.id
          ? `${selectedConvo.sender_raw_user_meta_data.first_name} ${selectedConvo.sender_raw_user_meta_data.last_name}`
          : selectedConvo.receiver_id !== user.id
          ? `${selectedConvo.receiver_raw_user_meta_data.first_name} ${selectedConvo.receiver_raw_user_meta_data.last_name}`
          : "Unknown";

      setPartnerDisplayName(partnerDisplayName);
    } else {
      setPartnerDisplayName("");
    }
  }, [selectedConvo, user.id]);

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, selectedConvo]);

  return (
    <>
      <div className="w-full h-full flex flex-col items-center bg-gray-50">
        <ChatHeader />
        {isLoading && (
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <Spinner color="success" />
          </div>
        )}
        {!isLoading && (
          <>
            <div className="flex flex-col h-full w-full max-w-7xl overflow-hidden">
              <div className="h-full w-full grid grid-cols-1 lg:grid-cols-[400px,1fr] gap-4 p-4">
                {/* headers */}
                <div
                  className={`${
                    currentView === "headers" ? "block" : "hidden"
                  } lg:block h-full w-full overflow-y-auto`}
                >
                  <div className="h-full w-full flex flex-col rounded-lg border border-gray-200 bg-white shadow-lg">
                    <div className="p-4 border-b border-gray-200 bg-green-50">
                      <h2 className="text-lg font-semibold text-green-800">
                        Messages
                      </h2>
                    </div>
                    <ul className="h-full w-full flex flex-col overflow-y-auto">
                      {chatHeaders && chatHeaders.length === 0 ? (
                        <li className="flex justify-center items-center h-full text-gray-500">
                          <div className="text-center">
                            <div className="text-2xl mb-2">💬</div>
                            <div>No chat history</div>
                          </div>
                        </li>
                      ) : (
                        user &&
                        chatHeaders.map((item: any, index: any) => {
                          const displayName =
                            item.sender_id !== user.id
                              ? `${item.sender_raw_user_meta_data.first_name} ${item.sender_raw_user_meta_data.last_name}`
                              : item.receiver_id !== user.id
                              ? `${item.receiver_raw_user_meta_data.first_name} ${item.receiver_raw_user_meta_data.last_name}`
                              : "Unknown";

                          const displayImage =
                            item.sender_id !== user.id
                              ? item.sender_raw_user_meta_data.profile_picture
                              : item.receiver_id !== user.id
                              ? item.receiver_raw_user_meta_data.profile_picture
                              : "";

                          // Determine if the user is the latest messager
                          const isUserLatestMessager =
                            item.sender_id === user.id;

                          return (
                            <li
                              key={item.chat_message_id}
                              className={`${
                                selectedConvo &&
                                selectedConvo.chat_message_id ===
                                  item.chat_message_id
                                  ? "bg-green-100 border-r-4 border-green-500"
                                  : "hover:bg-gray-50"
                              } flex items-center py-3 px-4 cursor-pointer w-full border-b border-gray-100 transition-colors duration-200`}
                              onClick={() => {
                                setSelectedConvo(item);
                                handleChatHeaderClick(
                                  item.sender_id === user.id
                                    ? item.receiver_id
                                    : item.sender_id
                                );
                              }}
                            >
                              <span className="w-full flex items-center gap-3">
                                <div className="flex-shrink-0">
                                  {!displayImage ? (
                                    <Avatar
                                      size="md"
                                      name={displayName}
                                      showFallback
                                      disableAnimation
                                      className="ring-2 ring-gray-200"
                                    />
                                  ) : (
                                    <Avatar
                                      size="md"
                                      src={displayImage}
                                      showFallback
                                      disableAnimation
                                      className="ring-2 ring-gray-200"
                                    />
                                  )}
                                </div>

                                <div className="flex flex-col justify-center truncate flex-1 min-w-0">
                                  <span className="truncate font-medium text-gray-900">
                                    {displayName}
                                  </span>
                                  <span className="text-sm text-gray-600 truncate">
                                    {isUserLatestMessager
                                      ? `You: ${item.message}`
                                      : item.message}{" "}
                                  </span>
                                </div>
                              </span>
                            </li>
                          );
                        })
                      )}
                    </ul>
                  </div>
                </div>

                {/* messages */}
                <div
                  className={`${
                    currentView === "chat" ? "block" : "hidden"
                  } lg:block h-full w-full overflow-y-auto`}
                >
                  {selectedConvo ? (
                    <>
                      <div className="h-full w-full flex flex-col rounded-lg border border-gray-200 bg-white shadow-lg">
                        {/* messages header */}
                        <div className="w-full h-16 flex items-center justify-between p-4 border-b border-gray-200 bg-white rounded-t-lg">
                          <div className="flex items-center gap-3">
                            <Button
                              isIconOnly
                              startContent={<IoArrowBack size={18} />}
                              variant="light"
                              size="sm"
                              className="lg:hidden text-gray-600"
                              onClick={() => {
                                setSelectedConvo(null);
                                setCurrentView("headers");
                              }}
                            />
                            <div className="flex items-center gap-3">
                              <Avatar
                                src={
                                  selectedConvo.sender_id !== user.id
                                    ? selectedConvo.sender_raw_user_meta_data
                                        .profile_picture
                                    : selectedConvo.receiver_raw_user_meta_data
                                        .profile_picture
                                }
                                name={partnerDisplayName}
                                size="sm"
                                showFallback
                                disableAnimation
                                className="ring-2 ring-gray-200"
                              />
                              <h3 className="text-lg font-semibold text-gray-900 truncate">
                                {partnerDisplayName}
                              </h3>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              isIconOnly
                              variant="light"
                              size="sm"
                              className="text-gray-500 hover:text-gray-700"
                            >
                              <BsThreeDotsVertical size={16} />
                            </Button>
                          </div>
                        </div>

                        {/* messages body */}
                        <div className="w-full h-full flex flex-col gap-1 flex-grow p-4 overflow-y-auto bg-gray-50">
                          {chatMessages.length === 0 ? (
                            <div className="flex justify-center items-center h-full text-gray-500">
                              <div className="text-center">
                                <div className="text-4xl mb-4">💬</div>
                                <div className="text-lg">
                                  Start a conversation
                                </div>
                                <div className="text-sm">
                                  Send a message to get started
                                </div>
                              </div>
                            </div>
                          ) : (
                            chatMessages.map((message) => {
                              const isSender =
                                message.sender_id === user.id ? true : false;

                              const partnerProfilePicture = isSender
                                ? message.sender_profile_picture
                                : message.receiver_profile_picture;

                              return (
                                <div
                                  key={message.chat_message_id}
                                  className={`flex gap-3 items-end mb-4 ${
                                    isSender ? "justify-end" : ""
                                  }`}
                                >
                                  {!isSender && (
                                    <div className="flex-shrink-0">
                                      {!partnerProfilePicture ? (
                                        <Avatar
                                          name={partnerDisplayName}
                                          size="sm"
                                          showFallback
                                          disableAnimation
                                          className="ring-2 ring-gray-200"
                                        />
                                      ) : (
                                        <Avatar
                                          src={partnerProfilePicture}
                                          size="sm"
                                          showFallback
                                          disableAnimation
                                          className="ring-2 ring-gray-200"
                                        />
                                      )}
                                    </div>
                                  )}

                                  <div
                                    className={`message max-w-xs lg:max-w-md xl:max-w-lg py-3 px-4 rounded-2xl shadow-sm ${
                                      isSender
                                        ? "bg-green-500 text-white rounded-br-md"
                                        : "bg-white text-gray-900 border border-gray-200 rounded-bl-md"
                                    }`}
                                    style={{ whiteSpace: "pre-wrap" }} // Preserve newlines
                                  >
                                    {message.message}
                                  </div>
                                </div>
                              );
                            })
                          )}
                          <div ref={bottomRef} />
                        </div>

                        {/* messages footer */}
                        <div className="w-full flex p-4 gap-3 border-t border-gray-200 bg-white rounded-b-lg">
                          <Textarea
                            placeholder="Type your message..."
                            color="success"
                            variant="bordered"
                            minRows={1}
                            maxRows={4}
                            value={messageInput}
                            onChange={(e) => setMessageInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                handleSubmit();
                              }
                            }}
                            classNames={{
                              input: "text-sm",
                              inputWrapper:
                                "border-gray-300 hover:border-green-400 focus-within:border-green-500",
                            }}
                          />
                          <Button
                            isDisabled={!messageInput.trim()}
                            color="success"
                            className={`${
                              !messageInput.trim() ? "opacity-50" : ""
                            } text-white font-medium px-6`}
                            onClick={handleSubmit}
                          >
                            Send
                          </Button>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="h-full w-full flex justify-center items-center rounded-lg border border-gray-200 bg-white shadow-lg">
                      <div className="text-center text-gray-500">
                        <div className="text-6xl mb-4">💬</div>
                        <div className="text-xl font-medium mb-2">
                          Welcome to Messages
                        </div>
                        <div className="text-sm">
                          Select a conversation to start chatting
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default ChatPage;
