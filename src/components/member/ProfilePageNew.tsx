"use client";

import { RootState } from "@/app/reduxUtils/store";
import { setUser } from "@/app/reduxUtils/userSlice";
import { useHandleLogout } from "@/utils/authUtils";
import { supabase, supabaseAdmin } from "@/utils/supabase";
import {
  Avatar,
  Button,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Spinner,
} from "@nextui-org/react";
import React, { useRef } from "react";
import { useEffect, useState } from "react";
import {
  FaCamera,
  FaFileAlt,
  FaList,
  FaLock,
  FaSignOutAlt,
  FaTrash,
} from "react-icons/fa";
import { MdOutlineChevronRight } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import { EyeSlashFilledIcon } from "../../../public/icons/EyeSlashFilledIcon";
import { EyeFilledIcon } from "../../../public/icons/EyeFilledIcon";

const ProfilePage = () => {
  const user = useSelector((state: RootState) => state.user.user);
  const dispatch = useDispatch();
  const handleLogout = useHandleLogout();

  // password state
  const [passwordInfo, sePasswordInfo] = useState({ password: "" });
  const [isInputUserPasswordVisible, setIsInputUserPasswordVisible] =
    useState(false);
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  // Image state
  const [displayImage, setDisplayImage] = useState({
    profile_picture: "",
  });
  const [displayImageOpen, setDisplayImageOpen] = useState(false);
  const BUCKET_NAME = "avatars";

  const [isLoading, setIsLoading] = useState(true);
  const [isTermsAndConditionsOpen, setIsTermsAndConditionsOpen] =
    useState(false);

  useEffect(() => {
    if (user && user.user_metadata) {
      const { profile_picture, password } = user.user_metadata;

      setDisplayImage({ profile_picture });
      sePasswordInfo({ password });

      setIsLoading(false);
    }
  }, [user]);

  const onLogoutClick = () => {
    handleLogout();
  };

  const reloadUser = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    dispatch(setUser(user));
  };

  const handleDeleteToggle = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this user? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      const { error } = await supabaseAdmin.auth.admin.deleteUser(user.id);
      if (error) throw error;

      if (displayImage.profile_picture) {
        const { error } = await supabase.storage
          .from(BUCKET_NAME)
          .remove([`public/${user.id}`]);

        if (error) throw error;
      }

      setIsLoading(true);
      handleLogout();
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  const handlePasswordSave = async () => {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
        data: {
          password: newPassword,
        },
      });
      if (error) throw error;

      reloadUser();
    } catch (error) {
      console.error("Error updating password information:", error);
    }
  };

  // Handlers for image
  const fileInputRef = useRef<any>(null);

  const handleClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setDisplayImageOpen(false);

    const files = e.target.files;

    if (files && files[0]) {
      setDisplayImage((prevState) => ({
        ...prevState,
        profile_picture: "",
      }));

      if (displayImage.profile_picture) {
        const { error } = await supabase.storage
          .from(BUCKET_NAME)
          .remove([`public/${user.id}`]);

        if (error) {
          console.error("Error deleting image:", error.message);
          return;
        }
      }

      const { data, error } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(`public/${user.id}`, files[0]);

      if (data && !error) {
        const { publicUrl } = supabase.storage
          .from(BUCKET_NAME)
          .getPublicUrl(data.path).data;

        const { error } = await supabase.auth.updateUser({
          data: {
            profile_picture: publicUrl,
          },
        });

        setDisplayImage((prevState) => ({
          ...prevState,
          profile_picture: publicUrl,
        }));

        reloadUser();

        if (error) throw error;
      }
    }
  };

  const handleImageDelete = async () => {
    setDisplayImageOpen(false);

    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([`public/${user.id}`]);

    if (error) {
      console.error("Error deleting image:", error.message);
      return;
    }

    await supabase.auth.updateUser({
      data: {
        profile_picture: "",
      },
    });

    setDisplayImage((prevState) => ({
      ...prevState,
      profile_picture: "",
    }));

    reloadUser();
  };

  return (
    <>
      {/* Password Change Modal */}
      <Modal
        backdrop="blur"
        placement="center"
        hideCloseButton={true}
        isOpen={isPasswordOpen}
        onOpenChange={setIsPasswordOpen}
        className="md:max-w-md h-full md:max-h-96 overflow-y-auto relative"
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="sticky top-0 bg-white">
                <h1>Change Password</h1>
              </ModalHeader>
              <ModalBody className="flex flex-col gap-5">
                <Input
                  type={isInputUserPasswordVisible ? "text" : "password"}
                  label="Old Password"
                  name="Old Password"
                  color="success"
                  variant="bordered"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  endContent={
                    <button
                      className="focus:outline-none"
                      type="button"
                      onClick={() =>
                        setIsInputUserPasswordVisible(
                          !isInputUserPasswordVisible
                        )
                      }
                    >
                      {isInputUserPasswordVisible ? (
                        <EyeSlashFilledIcon className="text-2xl text-default-400 pointer-events-none" />
                      ) : (
                        <EyeFilledIcon className="text-2xl text-default-400 pointer-events-none" />
                      )}
                    </button>
                  }
                />
                <Input
                  type={isInputUserPasswordVisible ? "text" : "password"}
                  label="New Password"
                  name="New Password"
                  color="success"
                  variant="bordered"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  endContent={
                    <button
                      className="focus:outline-none"
                      type="button"
                      onClick={() =>
                        setIsInputUserPasswordVisible(
                          !isInputUserPasswordVisible
                        )
                      }
                    >
                      {isInputUserPasswordVisible ? (
                        <EyeSlashFilledIcon className="text-2xl text-default-400 pointer-events-none" />
                      ) : (
                        <EyeFilledIcon className="text-2xl text-default-400 pointer-events-none" />
                      )}
                    </button>
                  }
                />
                <Input
                  type={isInputUserPasswordVisible ? "text" : "password"}
                  label="Confirm New Password"
                  name="Confirm New Password"
                  color="success"
                  variant="bordered"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  endContent={
                    <button
                      className="focus:outline-none"
                      type="button"
                      onClick={() =>
                        setIsInputUserPasswordVisible(
                          !isInputUserPasswordVisible
                        )
                      }
                    >
                      {isInputUserPasswordVisible ? (
                        <EyeSlashFilledIcon className="text-2xl text-default-400 pointer-events-none" />
                      ) : (
                        <EyeFilledIcon className="text-2xl text-default-400 pointer-events-none" />
                      )}
                    </button>
                  }
                />
              </ModalBody>
              <ModalFooter>
                <Button
                  color="success"
                  className="text-white"
                  isDisabled={
                    !oldPassword ||
                    !newPassword ||
                    !confirmNewPassword ||
                    newPassword !== confirmNewPassword
                  }
                  onClick={() => {
                    if (oldPassword !== passwordInfo.password)
                      return alert("Old password is incorrect");
                    if (newPassword !== confirmNewPassword)
                      return alert("Passwords do not match");
                    setIsLoading(true);
                    handlePasswordSave();
                  }}
                >
                  Save
                </Button>
                <Button
                  onClick={() => {
                    setIsPasswordOpen(false);
                  }}
                >
                  Close
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

      {/* Terms and Conditions Modal */}
      <Modal
        backdrop="blur"
        placement="center"
        hideCloseButton={true}
        isOpen={isTermsAndConditionsOpen}
        onOpenChange={setIsTermsAndConditionsOpen}
        className="md:max-w-md h-full md:max-h-96 overflow-y-auto relative"
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="sticky top-0 bg-white">
                <h1>Terms and Conditions</h1>
              </ModalHeader>
              <ModalBody className="flex flex-col gap-5">
                <h5>
                  Welcome to Kaitawan Tamu, the ASSCAT campus e-commerce web-app
                  designed to help students buy and sell preloved or unused
                  items. By using this platform, you agree to the following
                  terms and conditions:
                </h5>
                <ul className="list-disc list-inside">
                  <li>
                    <strong>Direct Sell or Auction:</strong> You can list items
                    for direct sale or auction. Ensure that all items listed are
                    in good condition and accurately described.
                  </li>
                  <li>
                    <strong>Meet-Up Arrangements:</strong> Users can chat to
                    arrange meet-ups for exchanging items. Always choose safe
                    and public locations for meet-ups.
                  </li>
                  <li>
                    <strong>AI Assistance:</strong> Our AI is available to help
                    you with quick questions about items. Use this feature
                    responsibly and avoid misuse.
                  </li>
                  <li>
                    <strong>Respectful Communication:</strong> Maintain
                    respectful and courteous communication with other users. Any
                    form of harassment or abuse will not be tolerated.
                  </li>
                  <li>
                    <strong>Compliance with Laws:</strong> Ensure that all
                    transactions comply with local laws and regulations. Illegal
                    items are strictly prohibited.
                  </li>
                </ul>
                <p>
                  By using Kaitawan Tamu, you agree to adhere to these terms and
                  conditions. Happy buying and selling!
                </p>
              </ModalBody>
              <ModalFooter>
                <Button
                  onClick={() => {
                    setIsTermsAndConditionsOpen(false);
                  }}
                >
                  Close
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

      {/* Main Profile Content */}
      <div className="w-full h-full flex flex-col items-center bg-gray-50">
        {isLoading && (
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <Spinner color="success" />
          </div>
        )}
        {!isLoading && (
          <>
            {/* Profile Header */}
            <div className="w-full bg-gradient-to-br from-green-600 via-green-700 to-green-800 shadow-lg">
              <div className="w-full max-w-4xl mx-auto px-6 py-8">
                <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                  <div className="relative group">
                    <Avatar
                      src={displayImage.profile_picture}
                      alt="Profile"
                      className="w-24 h-24 md:w-32 md:h-32 ring-4 ring-white/20 shadow-xl cursor-pointer transition-transform group-hover:scale-105"
                      onClick={handleClick}
                    />
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity rounded-full flex items-center justify-center">
                      <FaCamera className="text-white text-xl" />
                    </div>
                  </div>
                  <div className="flex flex-col text-white text-center md:text-left flex-1">
                    <h1 className="text-2xl md:text-4xl font-bold mb-2">
                      {`${user?.user_metadata?.first_name || ""} ${
                        user?.user_metadata?.last_name || ""
                      }`.trim() || "Loading..."}
                    </h1>
                    <p className="text-green-100 text-sm md:text-base mb-4">
                      {user?.email || "Loading..."}
                    </p>
                    <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                      <span className="px-3 py-1 bg-white/20 rounded-full text-xs font-medium">
                        Student
                      </span>
                      <span className="px-3 py-1 bg-white/20 rounded-full text-xs font-medium">
                        ASSCAT Campus
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Profile Content */}
            <div className="w-full max-w-4xl mx-auto px-6 py-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Account Settings */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                    <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                      <FaLock className="text-green-600" />
                      Account Settings
                    </h2>
                  </div>
                  <div className="p-6">
                    <ul className="space-y-4">
                      <li
                        className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors group"
                        onClick={handleClick}
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors">
                            <FaCamera className="text-blue-600" />
                          </div>
                          <span className="font-medium text-gray-700">
                            {!displayImage.profile_picture
                              ? "Upload Profile Photo"
                              : "Change Profile Photo"}
                          </span>
                        </div>
                        <MdOutlineChevronRight className="text-gray-400 group-hover:text-gray-600" />
                      </li>
                      <li
                        className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors group"
                        onClick={() => setIsPasswordOpen(true)}
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-orange-100 rounded-lg group-hover:bg-orange-200 transition-colors">
                            <FaLock className="text-orange-600" />
                          </div>
                          <span className="font-medium text-gray-700">
                            Change Password
                          </span>
                        </div>
                        <MdOutlineChevronRight className="text-gray-400 group-hover:text-gray-600" />
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Information & Support */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                    <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                      <FaFileAlt className="text-green-600" />
                      Information & Support
                    </h2>
                  </div>
                  <div className="p-6">
                    <ul className="space-y-4">
                      <li
                        className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors group"
                        onClick={() => setIsTermsAndConditionsOpen(true)}
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-purple-100 rounded-lg group-hover:bg-purple-200 transition-colors">
                            <FaFileAlt className="text-purple-600" />
                          </div>
                          <span className="font-medium text-gray-700">
                            Terms and Conditions
                          </span>
                        </div>
                        <MdOutlineChevronRight className="text-gray-400 group-hover:text-gray-600" />
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Danger Zone */}
                <div className="lg:col-span-2">
                  <div className="bg-white rounded-xl shadow-sm border border-red-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-red-200 bg-red-50">
                      <h2 className="text-lg font-semibold text-red-900 flex items-center gap-2">
                        <FaTrash className="text-red-600" />
                        Danger Zone
                      </h2>
                    </div>
                    <div className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div
                          className="flex items-center justify-between p-4 rounded-lg border-2 border-red-200 hover:border-red-300 cursor-pointer transition-colors group bg-red-50"
                          onClick={handleDeleteToggle}
                        >
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-red-100 rounded-lg group-hover:bg-red-200 transition-colors">
                              <FaTrash className="text-red-600" />
                            </div>
                            <div>
                              <span className="font-medium text-red-700 block">
                                Delete Account
                              </span>
                              <span className="text-sm text-red-600">
                                Permanently delete your account
                              </span>
                            </div>
                          </div>
                          <MdOutlineChevronRight className="text-red-400 group-hover:text-red-600" />
                        </div>

                        <div
                          className="flex items-center justify-between p-4 rounded-lg border-2 border-orange-200 hover:border-orange-300 cursor-pointer transition-colors group bg-orange-50"
                          onClick={() => {
                            const confirmed = window.confirm(
                              "Are you sure you want to log out?"
                            );
                            if (confirmed) {
                              setIsLoading(true);
                              onLogoutClick();
                            }
                          }}
                        >
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-orange-100 rounded-lg group-hover:bg-orange-200 transition-colors">
                              <FaSignOutAlt className="text-orange-600" />
                            </div>
                            <div>
                              <span className="font-medium text-orange-700 block">
                                Logout
                              </span>
                              <span className="text-sm text-orange-600">
                                Sign out of your account
                              </span>
                            </div>
                          </div>
                          <MdOutlineChevronRight className="text-orange-400 group-hover:text-orange-600" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              id="profile-picture-upload"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
          </>
        )}
      </div>
    </>
  );
};

export default ProfilePage;
