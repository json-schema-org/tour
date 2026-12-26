"use client";

import React, { useEffect, useState } from "react";
import Like from "@/app/styles/icons/BiLike";
import Dislike from "@/app/styles/icons/BiDislike";
import { Flex } from "@chakra-ui/react";
import { usePathname } from "next/navigation";
import styles from "./Feedback.module.css";
import { googleSheetAPIRoute } from "@/lib/contentVariables";

export default function Feedback() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const pathname = usePathname();
  const submitFeedback = async (feedback: string) => {
    await fetch(googleSheetAPIRoute, {
      method: "POST",
      body: JSON.stringify({
        feedback: feedback,
        path: pathname,
      }),
    });
    const feedbackStorage = localStorage.getItem("feedback");
    if (feedbackStorage) {
      try {
        const feedbackData = JSON.parse(feedbackStorage);
        if (Array.isArray(feedbackData)) {
          feedbackData.push(pathname);
          localStorage.setItem("feedback", JSON.stringify(feedbackData));
        }
      } catch {
        localStorage.setItem("feedback", JSON.stringify([pathname]));
      }
    }
  };

  useEffect(() => {
    const feedbackStorage = localStorage.getItem("feedback");
    if (feedbackStorage) {
      try {
        const feedbackData = JSON.parse(feedbackStorage);
        if (Array.isArray(feedbackData) && feedbackData.includes(pathname)) {
          setIsSubmitted(true);
        }
      } catch {
        localStorage.setItem("feedback", JSON.stringify([]));
      }
    } else {
      localStorage.setItem("feedback", JSON.stringify([]));
    }
  }, [pathname]);

  if (isSubmitted) {
    return (
      <Flex
        dir="row"
        justifyContent={"end"}
        gap={"10px"}
        className={styles.feedbackSubmitted}
      >
        Feedback submitted. Thank you!
      </Flex>
    );
  }
  return (
    <Flex dir="row" justifyContent={"end"} gap={"10px"}>
      <button
        onClick={() => {
          submitFeedback("like");
          setIsSubmitted(true);
        }}
      >
        <Like />
      </button>
      <button
        onClick={() => {
          submitFeedback("dislike");
          setIsSubmitted(true);
        }}
      >
        <Dislike />
      </button>
    </Flex>
  );
}
