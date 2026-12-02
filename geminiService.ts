export const getForumSupport = async (prompt: string, memberContext: any): Promise<string> => {
  // Sanitize memberContext to only include essential profile & financial fields
  const safeContext = memberContext ? {
    id: memberContext.id,
    name: memberContext.name,
    role: memberContext.role,
    totalSaved: memberContext.totalSaved,
    monthlySavings: memberContext.monthlySavings,
    totalDue: memberContext.totalDue,
    profitShare: memberContext.profitShare,
    joiningDate: memberContext.joiningDate,
    email: memberContext.email,
    phone: memberContext.phone,
  } : null;

  try {
    const response = await fetch('/api/gemini/support', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt, memberContext: safeContext }),
    });

    if (response.ok) {
      const data = await response.json();
      if (data.text) return data.text;
    }
  } catch (error) {
    console.warn('Backend Gemini API endpoint unreachable or returned error, activating domain fallback:', error);
  }

  // Graceful client-side fallback using member profile & domain context
  const q = prompt.toLowerCase();
  const name = safeContext?.name || "সম্মানিত সদস্য";
  const saved = safeContext?.totalSaved ? `৳${safeContext.totalSaved.toLocaleString()}` : "০";
  const due = safeContext?.totalDue ? `৳${safeContext.totalDue.toLocaleString()}` : "০";
  const monthly = safeContext?.monthlySavings ? `৳${safeContext.monthlySavings.toLocaleString()}` : "৫,০০০";
  const profit = safeContext?.profitShare ? `৳${safeContext.profitShare.toLocaleString()}` : "০";

  if (q.includes("বকেয়া") || q.includes("বকেয়া") || q.includes("due")) {
    return `আসসালামু আলাইকুম ${name}! আপনার বর্তমান বকেয়ার পরিমাণ হলো **${due}** টাকা। আপনি 'সঞ্চয় জমা দিন' অপশন থেকে সহজেই বকেয়া পরিশোধ করতে পারেন। জমা অনুমোদিত হলে তা স্বয়ংক্রিয়ভাবে বকেয়া থেকে সমন্বয় হবে।`;
  } else if (q.includes("সঞ্চয়") || q.includes("জমা") || q.includes("টাকা") || q.includes("savings")) {
    return `আসসালামু আলাইকুম ${name}! ফোরামে আপনার মোট সঞ্চয় জমা হয়েছে **${saved}** টাকা। আপনার মাসিক সঞ্চয় কিস্তি **${monthly}** টাকা এবং লভ্যাংশ অংশীদারিত্ব **${profit}** টাকা।`;
  } else if (q.includes("কিভাবে জমা") || q.includes("জমা দিব") || q.includes("নিয়ম") || q.includes("পেমেন্ট")) {
    return `জমা দেওয়ার সহজ নিয়মাবলী:\n১. ড্যাশবোর্ডের **'সঞ্চয় জমা দিন'** বাটনে ক্লিক করুন।\n২. বিকাশ, নগদ বা ব্যাংক অ্যাকাউন্টে টাকা পাঠিয়ে ট্রানজেকশন আইডি ও পরিমাণ লিখুন।\n৩. এডমিন অনুমোদন করলে সাথে সাথে ডিজিটাল মানি রিসিট তৈরি হবে এবং বকেয়া সমন্বয় হবে।`;
  } else if (q.includes("ব্যবসা") || q.includes("বিনিয়োগ") || q.includes("লাভ") || q.includes("business")) {
    return `আল ইত্তেহাদ ফোরামের মোট সঞ্চয় হালাল ও লাভজনক ব্যবসায় বিনিয়োগ করা হয়—যেমন সুপার শপ, কৃষি ও পোল্ট্রি ফার্ম এবং কমিউনিটি উদ্যোগ। বিনিয়োগের যাবতীয় আপডেট 'ব্যবসা ও বিনিয়োগ' সেকশনে স্বচ্ছভাবে প্রকাশ করা হয়।`;
  } else {
    return `আসসালামু আলাইকুম ${name}! আল ইত্তেহাদ ফোরামে আপনার মোট সঞ্চয় **${saved}** টাকা, বকেয়া **${due}** টাকা এবং লভ্যাংশ **${profit}** টাকা। ফোরামের সঞ্চয়, জমা রশিদ, নোটিশ বা যেকোনো বিষয়ে আরও বিস্তারিত জানতে প্রশ্ন করতে পারেন।`;
  }
};
