const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");

// Models
const User = require("./models/user");
const Notice = require("./models/notice");
const Complaint = require("./models/complaint");
const CropDiagnosis = require("./models/cropDiagnosis");
const Scheme = require("./models/scheme");
const Emergency = require("./models/emergency");
const Directory = require("./models/directory");

dotenv.config();

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/meragaon");
    console.log("Connected to MongoDB...");

    // 1. Clear database
    await User.deleteMany({});
    await Notice.deleteMany({});
    await Complaint.deleteMany({});
    await CropDiagnosis.deleteMany({});
    await Scheme.deleteMany({});
    await Emergency.deleteMany({});
    await Directory.deleteMany({});
    console.log("Cleared all collections.");

    // 2. Create Users
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("password", salt);

    const userObj = await User.create({
      name: "राम सिंह (Ram Singh)",
      mobile: "1234567890",
      password: hashedPassword,
      role: "user",
      village: "Dhuriya Imiliya"
    });

    const adminObj = await User.create({
      name: "प्रशासनिक अधिकारी (Admin)",
      mobile: "9876543210",
      password: hashedPassword,
      role: "admin",
      village: "Dhuriya Imiliya"
    });

    const superadminObj = await User.create({
      name: "मुख्य व्यवस्थापक (Super Admin)",
      mobile: "9999999999",
      password: hashedPassword,
      role: "superadmin",
      village: "Dhuriya Imiliya"
    });

    console.log("Users seeded successfully!");

    // 3. Create Notices
    await Notice.create([
      {
        title: "गाँव में कल बिजली कटौती (10 AM से 4 PM)",
        description: "बिजली विभाग द्वारा ट्रांसफार्मर मरम्मत कार्य के कारण कल दिनांक 23 जून को सुबह 10 बजे से शाम 4 बजे तक गाँव में बिजली आपूर्ति बाधित रहेगी। कृपया अपने आवश्यक कार्य समय से पूर्ण कर लें।",
        createdBy: adminObj._id
      },
      {
        title: "पीएम किसान सम्मान निधि की 17वीं किस्त जारी",
        description: "सभी किसान भाइयों को सूचित किया जाता है कि पीएम किसान सम्मान निधि की 17वीं किस्त सरकार द्वारा जारी कर दी गई है। अपने बैंक खाते का स्टेटस चेक करें और ई-केवाईसी पूर्ण रखें।",
        createdBy: adminObj._id
      }
    ]);
    console.log("Notices seeded.");

    // 4. Create Complaints
    await Complaint.create([
      {
        userId: userObj._id,
        title: "वार्ड 3 में पीने के पानी की समस्या",
        category: "पानी (Water)",
        description: "पिछले 4 दिनों से वार्ड नंबर 3 में सरकारी हैंडपंप खराब पड़ा है और पाइपलाइन से भी गंदा पानी आ रहा है। पीने के पानी के लिए गाँव वालों को दूर जाना पड़ रहा है। कृपया इसे जल्द ठीक करवाएं।",
        status: "Pending"
      },
      {
        userId: userObj._id,
        title: "मुख्य मार्ग पर गहरे गड्ढे और जलभराव",
        category: "sadak", // lower case/legacy or sadak category
        description: "गाँव के मुख्य चौराहे से स्कूल जाने वाले रास्ते पर बड़े-बड़े गड्ढे हो गए हैं। हल्की बारिश में भी यहाँ जलभराव हो जाता है, जिससे स्कूल जाने वाले बच्चों को भारी परेशानी हो रही है।",
        status: "In Progress"
      },
      {
        userId: userObj._id,
        title: "स्कूल के पास कचरे के ढेर की सफाई",
        category: "safai",
        description: "प्राथमिक विद्यालय के मुख्य गेट के बाहर लोग कचरा फेंक रहे हैं, जिससे वहाँ मक्खियाँ और मच्छर पनप रहे हैं। बच्चों के स्वास्थ्य पर इसका बुरा असर पड़ सकता है।",
        status: "Resolved",
        adminResponse: "कचरे के ढेर को साफ करवा दिया गया है और वहाँ एक बड़ा कचरा पात्र (Dustbin) रखवा दिया गया है। भविष्य में वहाँ कचरा फेंकने पर प्रतिबंध लगा दिया गया है।",
        expectedResolutionDate: new Date()
      }
    ]);
    console.log("Complaints seeded.");

    // 5. Create Crop Diagnoses
    await CropDiagnosis.create([
      {
        userId: userObj._id,
        image: "uploads/sample_crop_1.jpg", // placeholder relative path
        cropName: "टमाटर (Tomato)",
        disease: "पत्ती मरोड़ रोग (Leaf Curl Virus)",
        status: "Pending"
      },
      {
        userId: userObj._id,
        image: "uploads/sample_crop_2.jpg",
        cropName: "गेहूं (Wheat)",
        disease: "पीला रतुआ (Yellow Rust)",
        medicine: "Propiconazole 25% EC (प्रोपिकोनाजोल)",
        fertilizer: "NPK 19:19:19 और यूरिया संतुलित मात्रा में",
        advice: "फसल पर बीमारी के लक्षण दिखते ही 1 मिली दवा प्रति लीटर पानी में मिलाकर सुबह या शाम के समय छिड़काव करें। खेत में जलभराव न होने दें।",
        status: "Completed"
      }
    ]);
    console.log("Crop Diagnoses seeded.");

    // 6. Create Schemes
    await Scheme.create([
      {
        name: "प्रधानमंत्री किसान सम्मान निधि योजना",
        description: "इस योजना के अंतर्गत देश के सभी छोटे और सीमांत किसानों को साल में 6,000 रुपये की आर्थिक सहायता प्रदान की जाती है, जो 2,000 रुपये की तीन किश्तों में सीधे बैंक खातों में ट्रांसफर की जाती है।",
        eligibility: "सभी सीमांत एवं छोटे किसान जिनके पास कृषि योग्य भूमि है।",
        documents: "आधार कार्ड, भूमि के दस्तावेज (खतौनी), बैंक खाता विवरण, मोबाइल नंबर।",
        applyLink: "https://pmkisan.gov.in/"
      },
      {
        name: "निःशुल्क बोरिंग योजना (UP Free Boring Yojana)",
        description: "लघु एवं सीमांत कृषकों को सिंचाई हेतु बोरिंग कराने के लिए सरकार द्वारा अनुदान (सब्सिडी) प्रदान की जाती है। इससे सिंचाई संसाधनों का विकास होता है।",
        eligibility: "लघु एवं सीमांत किसान जिनकी जोत सीमा 2 हेक्टेयर से कम हो।",
        documents: "जाति प्रमाण पत्र, भूमि प्रमाण पत्र, आय प्रमाण पत्र, आधार कार्ड।",
        applyLink: "https://agriculture.up.gov.in/"
      }
    ]);
    console.log("Schemes seeded.");

    // 7. Create Emergency contacts
    await Emergency.create([
      {
        name: "पुलिस सहायता (Police Helpline)",
        designation: "आपातकालीन सेवा (Emergency Service)",
        mobile: "112"
      },
      {
        name: "स्वास्थ्य एम्बुलेंस (Ambulance)",
        designation: "चिकित्सा आपातकाल (Medical Emergency)",
        mobile: "108"
      },
      {
        name: "श्री दिनेश वर्मा (ग्राम प्रधान)",
        designation: "पंचायत अध्यक्ष (Gram Pradhan)",
        mobile: "9876543001"
      },
      {
        name: "डॉ. विकास सैनी (कृषि वैज्ञानिक)",
        designation: "कृषि विज्ञान केंद्र अधिकारी",
        mobile: "9876543002"
      }
    ]);
    console.log("Emergency contacts seeded.");

    // 8. Create Directory listings
    await Directory.create([
      {
        name: "महेश कुमार (Mahesh Kumar)",
        profession: "इलेक्ट्रीशियन (Electrician)",
        mobile: "9876543201",
        address: "वार्ड नंबर 4, धुरिया इमिलिया"
      },
      {
        name: "सतीश कुमार (Satish Kumar)",
        profession: "प्लंबर (Plumber)",
        mobile: "9876543202",
        address: "वार्ड नंबर 2, धुरिया इमिलिया"
      },
      {
        name: "रामू लोहार (Ramu Lohar)",
        profession: "कृषि उपकरण मरम्मत (Blacksmith)",
        mobile: "9876543203",
        address: "मुख्य बाजार, धुरिया इमिलिया"
      },
      {
        name: "डॉ. आर. के. सिन्हा",
        profession: "सामान्य चिकित्सक (Doctor)",
        mobile: "9876543204",
        address: "सामुदायिक स्वास्थ्य केंद्र, धुरिया इमिलिया"
      }
    ]);
    console.log("Directory seeded.");

    console.log("Seeding completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding data:", error);
    process.exit(1);
  }
};

seed();
