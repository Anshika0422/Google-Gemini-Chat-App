import React, { useState, useEffect, useContext, useRef } from "react";
import { useLocation } from "react-router-dom";
import axios from "../config/axios";
import { UserContext } from "../context/user.context";
import {
  initializeSocket,
  receiveMessage,
  sendMessage,
  getSocket,
  sendTyping,
  receiveTyping,
  sendReaction,
  receiveReaction,
} from "../config/socket";
import Markdown from "markdown-to-jsx";
import hljs from "highlight.js";
import "highlight.js/styles/default.css";
import { getWebContainer } from "../config/webContainer";
import Picker from "@emoji-mart/react";
import data from "@emoji-mart/data";

function SyntaxHighlightedCode(props) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current && props.className?.includes("lang-") && window.hljs) {
      window.hljs.highlightElement(ref.current);
      ref.current.removeAttribute("data-highlighted");
    }
  }, [props.className, props.children]);
  return <code {...props} ref={ref} />;
}

const emojiOptions = ["👍", "❤️", "😂", "😮", "😢", "🙏", "💕"];

const Project = () => {
  const location = useLocation();
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState([]);
  const [project, setProject] = useState(location.state.project);
  const [message, setMessage] = useState("");
  const [users, setUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [fileTree, setFileTree] = useState({});
  const [currentFile, setCurrentFile] = useState(null);
  const [openFiles, setOpenFiles] = useState([]);
  const [webContainer, setWebContainer] = useState(null);
  const [iframeUrl, setIframeUrl] = useState(null);
  const [runProcess, setRunProcess] = useState(null);
  const [typingUsers, setTypingUsers] = useState(new Set());
  const { user } = useContext(UserContext);
  const messageBox = useRef(null);
  const [showEmojiPickerFor, setShowEmojiPickerFor] = useState(null);
  const emojiPickerRef = useRef(null);
  const [activeReactionBarId, setActiveReactionBarId] = useState(null);
  const [clickedEmoji, setClickedEmoji] = useState(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        emojiPickerRef.current &&
        !emojiPickerRef.current.contains(event.target)
      ) {
        setShowEmojiPickerFor(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleUserSelect = (id) => {
    setSelectedUserId((prev) =>
      prev.includes(id) ? prev.filter((uid) => uid !== id) : [...prev, id]
    );
  };

  const addCollaborators = () => {
    axios
      .put("/projects/add-user", {
        projectId: project._id,
        users: selectedUserId,
      })
      .then(() => setIsModalOpen(false))
      .catch(console.log);
  };

  const send = () => {
    if (!message.trim()) return;
    const messageObject = {
      message: JSON.stringify({ text: message }),
      sender: user,
      reactions: {},
    };
    sendMessage("project-message", messageObject);
    setMessages((prev) => [...prev, { ...messageObject, outgoing: true }]);
    setMessage("");
  };

  function WriteAiMessage(message) {
    const messageObject = JSON.parse(message);
    return (
      <div className="overflow-auto bg-slate-950 text-white rounded-sm p-2">
        <Markdown
          children={messageObject.text}
          options={{ overrides: { code: SyntaxHighlightedCode } }}
        />
      </div>
    );
  }

  const scrollToBottom = () => {
    if (messageBox.current) {
      messageBox.current.scrollTop = messageBox.current.scrollHeight;
    }
  };

  function saveFileTree(ft) {
    axios
      .put("/projects/update-file-tree", {
        projectId: project._id,
        fileTree: ft,
      })
      .catch(console.log);
  }

  const addReaction = (messageIndex, emoji) => {
    const msg = messages[messageIndex];
    const reactions = { ...(msg.reactions || {}) };
    if (!reactions[emoji]) reactions[emoji] = [];
    if (!reactions[emoji].includes(user._id)) {
      reactions[emoji].push(user._id);
    } else {
      reactions[emoji] = reactions[emoji].filter((id) => id !== user._id);
      if (reactions[emoji].length === 0) delete reactions[emoji];
    }

    const updatedMessages = [...messages];
    updatedMessages[messageIndex].reactions = reactions;
    setMessages(updatedMessages);
    sendReaction({ messageIndex, reactions });
  };

  useEffect(() => {
    initializeSocket(project._id);

    if (!webContainer) {
      getWebContainer().then(setWebContainer);
    }

    const messageHandler = (data) => {
      if (data.sender._id !== user._id) {
        const message = JSON.parse(data.message);
        if (message.fileTree && typeof message.fileTree === "object") {
          webContainer?.mount(message.fileTree);
          setFileTree(message.fileTree);
        }

        if (data.sender._id === "ai") {
          setTypingUsers((prev) => new Set(prev).add("AI"));
          setTimeout(() => {
            setTypingUsers((prev) => {
              const updated = new Set(prev);
              updated.delete("AI");
              return updated;
            });
            setMessages((prev) => [...prev, { ...data, outgoing: false }]);
          }, 2000);
        } else {
          setMessages((prev) => [...prev, { ...data, outgoing: false }]);
        }
      }
    };

    const typingHandler = ({ userId, userEmail }) => {
      if (userId === user._id) return;
      setTypingUsers((prev) => new Set(prev).add(userEmail));
      setTimeout(() => {
        setTypingUsers((prev) => {
          const updated = new Set(prev);
          updated.delete(userEmail);
          return updated;
        });
      }, 3000);
    };

    const reactionHandler = ({ messageIndex, reactions }) => {
      setMessages((prev) => {
        const updated = [...prev];
        if (updated[messageIndex]) {
          updated[messageIndex].reactions = reactions;
        }
        return updated;
      });
    };

    receiveMessage("project-message", messageHandler);
    receiveTyping(typingHandler);
    receiveReaction(reactionHandler);

    return () => {
      const socket = getSocket();
      if (socket) {
        socket.off("project-message", messageHandler);
        socket.off("typing", typingHandler);
        socket.off("reaction", reactionHandler);
      }
    };
  }, [project._id, user._id, webContainer]);

  useEffect(() => {
    axios.get(`/projects/get-project/${project._id}`).then((res) => {
      setProject(res.data.project);
      setFileTree(res.data.project.fileTree || {});
    });

    axios.get("/users/all").then((res) => setUsers(res.data.users));
  }, []);

  useEffect(scrollToBottom, [messages, typingUsers]);

  const handleInputChange = (e) => {
    setMessage(e.target.value);
    sendTyping(project._id);
  };

  return (
    <main className="h-screen w-screen flex bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100 font-sans">
      <section className="left relative flex flex-col h-screen min-w-96 bg-slate-300">
        {/* Header */}
        <header className="flex justify-between items-center p-3 px-5 w-full absolute top-0 bg-white dark:bg-gray-800 shadow-sm z-10">
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex gap-2 items-center text-blue-600 hover:text-blue-800 font-medium transition"
          >
            <i className="ri-add-fill text-xl"></i>
            <span>Add Collaborator</span>
          </button>
          <button
            onClick={() => setIsSidePanelOpen(!isSidePanelOpen)}
            className="p-2 text-gray-700 hover:text-black transition"
          >
            <i className="ri-group-fill text-xl"></i>
          </button>
        </header>

        {/* Messages */}
        <div className="conversation-area flex flex-col relative flex-grow overflow-hidden" style={{ height: 'calc(100vh - 5rem)' }}>
          <div
  ref={messageBox}
  className="overflow-y-auto flex flex-col gap-3 px-4 py-2"
  style={{ height: 'calc(100vh - 5rem)' }}
>

            {messages.map((msg, idx) => {
              let parsed;
              try {
                parsed = JSON.parse(msg.message);
              } catch {
                parsed = { text: msg.message };
              }
              return (
               <div
  key={idx}
 className={`max-w-[75%] md:max-w-[60%] w-auto p-3 rounded-2xl shadow-md relative break-words whitespace-pre-wrap overflow-hidden ${
  msg.outgoing
    ? "ml-auto bg-gradient-to-br from-sky-400 to-blue-300 text-white"
    : "bg-gradient-to-br from-gray-100 to-gray-200 text-gray-900"
}`}

>

                  <small
                    className={`text-xs mb-1 block font-medium ${
                      msg.outgoing ? "text-white/80" : "text-gray-500"
                    }`}
                  >
                    {msg.sender.email}
                  </small>

                 {msg.sender._id === "ai" ? (
  (() => {
    try {
      return WriteAiMessage(msg.message);
    } catch {
      return (
        <p className="text-red-500 text-sm">
          Invalid AI message
        </p>
      );
    }
  })()
) : (
  <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
    {parsed.text}
  </p>
)}


                  {msg.reactions && (
                    <div className="flex gap-2 mt-2 flex-wrap">
                      {Object.entries(msg.reactions).map(([emoji, userIds]) => (
                        <div
                          key={emoji}
                          onClick={() => {
                            addReaction(idx, emoji);
                            setClickedEmoji(`${idx}-${emoji}`);
                            setTimeout(() => setClickedEmoji(null), 300); // reset after animation
                          }}
                          className={`px-2 py-1 rounded-full text-sm border shadow-sm transition-all duration-150 cursor-pointer ${
                            userIds.includes(user._id)
                              ? "bg-blue-100 text-blue-600 font-semibold border-blue-300"
                              : "bg-white text-gray-700 hover:bg-gray-100"
                          }`}
                        >
                          {emoji} {userIds.length}
                        </div>
                      ))}
                    </div>
                  )}

                  <div
                    className="flex gap-1 mt-1 flex-wrap"
                    ref={emojiPickerRef}
                  >
                    {showEmojiPickerFor === idx ? (
                      <>
                        {emojiOptions.map((emoji) => (
                          <button
                            key={emoji}
                            onClick={() => {
                              addReaction(idx, emoji);
                              setShowEmojiPickerFor(null);
                            }}
                            className="text-lg hover:scale-110 transition"
                          >
                            {emoji}
                          </button>
                        ))}
                      </>
                    ) : (
                      <button
                        onClick={() => setShowEmojiPickerFor(idx)}
                        className="text-lg"
                      >
                        <i className="ri-emotion-line text-base" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {typingUsers.size > 0 && (
              <div className="text-sm italic text-gray-600 px-2">
                {Array.from(typingUsers).join(", ")}{" "}
                {typingUsers.size === 1 ? "is" : "are"} typing...
              </div>
            )}
          </div>
        </div>

        <div className="p-3 flex gap-2 border-t border-gray-700 bg-slate-900 dark:bg-slate-900 transition-colors">
          <input
            value={message}
            onChange={handleInputChange}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Type a message..."
            className="flex-grow p-3 rounded-full border border-slate-700 bg-slate-800 text-white placeholder:text-gray-400 shadow-inner focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={send}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-full transition dark:shadow-none"
          >
            <i className="ri-send-plane-fill text-lg"></i>
          </button>
        </div>

        <div
          className={`side-panel w-full h-full flex flex-col gap-2 bg-white dark:bg-[#0f172a] shadow-lg absolute transition-transform ${
            isSidePanelOpen ? "translate-x-0" : "-translate-x-full"
          } top-0`}
        >
          <header className="flex justify-between items-center p-3 px-5 bg-gray-100 dark:bg-[#1e293b] border-b transition-colors">
            <h1 className="font-semibold text-lg">Collaborators</h1>
            <button
              onClick={() => setIsSidePanelOpen(!isSidePanelOpen)}
              className="text-gray-600 hover:text-black"
            >
              <i className="ri-close-fill text-xl"></i>
            </button>
          </header>

          <div className="users flex flex-col gap-2 p-2">
            {project.users?.map((user, index) => (
              <div
                key={`${user._id}-${index}`}
                className="user flex items-center gap-3 p-2 rounded hover:bg-gray-100 dark:hover:bg-slate-700 cursor-pointer transition shadow-sm"
              >
                <div className="w-10 h-10 rounded-full bg-slate-500 flex items-center justify-center text-white text-xl">
                  <i className="ri-user-fill" />
                </div>
                <h1 className="font-medium text-gray-800 text-sm">
                  {user.email}
                </h1>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="right bg-gray-100 dark:bg-gray-950 flex-grow h-full flex transition-colors">
        <div className="explorer h-full max-w-64 min-w-52 bg-slate-100 dark:bg-gray-900 border-r border-gray-300 dark:border-gray-700">
          <div className="file-tree w-full">
            {Object.keys(fileTree || {}).map((file, index) => (
              <button
                key={index}
                onClick={() => {
                  setCurrentFile(file);
                  setOpenFiles([...new Set([...openFiles, file])]);
                }}
                className={`tree-element cursor-pointer p-2 px-4 text-left flex items-center gap-2 border-b transition rounded-sm
    ${
      currentFile === file
        ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 font-semibold"
        : "bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-300"
    }
  `}
              >
                <i className="ri-file-fill text-base text-gray-500" />
                <p className="font-medium truncate">{file}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="code-editor flex flex-col flex-grow h-full">
          <div className="top flex justify-between items-center p-2 bg-slate-100 dark:bg-slate-800 border-b dark:border-gray-700 transition-colors">
            <div className="files flex">
              {openFiles.map((file, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentFile(file)}
                  className={`open-file p-2 px-4 border-r text-sm ${
                    currentFile === file
                      ? "bg-blue-600 text-white"
                      : "bg-slate-200 dark:bg-slate-700 text-gray-800 dark:text-gray-100 hover:bg-slate-300 dark:hover:bg-slate-600"
                  }`}
                >
                  {file}
                </button>
              ))}
            </div>
            <div className="actions flex gap-2">
              <button
                onClick={async () => {
                  await webContainer.mount(fileTree);

                  const installProcess = await webContainer.spawn("npm", [
                    "install",
                  ]);

                  installProcess.output.pipeTo(
                    new WritableStream({
                      write(chunk) {
                        console.log(chunk);
                      },
                    })
                  );

                  if (runProcess) {
                    runProcess.kill();
                  }

                  const tempRunProcess = await webContainer.spawn("npm", [
                    "start",
                  ]);

                  tempRunProcess.output.pipeTo(
                    new WritableStream({
                      write(chunk) {
                        console.log(chunk);
                      },
                    })
                  );

                  setRunProcess(tempRunProcess);

                  webContainer.on("server-ready", (port, url) => {
                    console.log(port, url);
                    setIframeUrl(url);
                  });
                }}
                className="p-2 px-4 rounded-md bg-green-600 text-white hover:bg-green-700 transition shadow-sm"
              >
                Run
              </button>
            </div>
          </div>
          <div className="code-area p-2 flex-grow overflow-auto whitespace-pre-wrap bg-white dark:bg-slate-900 text-gray-900 dark:text-gray-100 font-mono transition-colors">
            {currentFile && (
              <textarea
                className="w-full h-full outline-none resize-none bg-white dark:bg-slate-900 p-2 text-gray-900 dark:text-gray-100 transition-colors"
                value={fileTree[currentFile]}
                onChange={(e) => {
                  const newFileTree = {
                    ...fileTree,
                    [currentFile]: e.target.value,
                  };
                  setFileTree(newFileTree);
                  saveFileTree(newFileTree);
                }}
              />
            )}
          </div>
        </div>

        <div className="preview max-w-96 h-full bg-white dark:bg-slate-900 border-l border-gray-300 dark:border-gray-700 p-2 overflow-auto transition-colors">
          {iframeUrl && (
            <iframe src={iframeUrl} className="w-full h-full" title="preview" />
          )}
        </div>
      </section>

      {/* Modal to add collaborators */}
      {isModalOpen && (
        <div className="modal fixed inset-0 flex justify-center items-center bg-black bg-opacity-50 z-50">
          <div className="modal-content bg-white dark:bg-slate-800 dark:text-white p-6 rounded-lg shadow-lg max-w-md w-full transition-colors">
            <h2 className="text-lg font-semibold mb-4">Add Collaborators</h2>
            <div className="users-list max-h-60 overflow-auto mb-4">
              {users
                .filter(
                  (u) => !project.users.some((user) => user._id === u._id)
                )
                .map((user) => (
                  <div
                    key={user._id}
                    className="user-item flex items-center gap-2 mb-2"
                  >
                    <input
                      type="checkbox"
                      id={`user-${user._id}`}
                      checked={selectedUserId.includes(user._id)}
                      onChange={() => handleUserSelect(user._id)}
                    />
                    <label htmlFor={`user-${user._id}`}>{user.email}</label>
                  </div>
                ))}
            </div>
            <button
              onClick={addCollaborators}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
            >
              Add
            </button>
            <button
              onClick={() => setIsModalOpen(false)}
              className="ml-2 px-4 py-2 bg-gray-300 hover:bg-gray-400 dark:bg-slate-700 dark:hover:bg-slate-600 text-black dark:text-white rounded transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </main>
  );
};

export default Project;
