# AgroBid: startup plan

> **This is coursework.** We wrote this plan as a group project for Lean Startup Management (MGT1022) at VIT Vellore (Vellore Institute of Technology), Winter Semester 2021-22. AgroBid is not a registered company. The costs are classroom estimates, and nothing here is an offer to invest.

This is a shorter, cleaned-up version of our final report. The [app in this repository](../README.md) is a working version of the product it describes.

## Contents

1. [The idea in one minute](#the-idea-in-one-minute)
2. [The problem](#the-problem)
3. [What we asked people](#what-we-asked-people)
4. [The product](#the-product)
5. [Who it is for](#who-it-is-for)
6. [How it makes money](#how-it-makes-money)
7. [Business model canvas](#business-model-canvas)
8. [The market](#the-market)
9. [Competition](#competition)
10. [Reaching customers](#reaching-customers)
11. [Operations](#operations)
12. [Technology](#technology)
13. [Team structure](#team-structure)
14. [Rules and licences](#rules-and-licences)
15. [Costs](#costs)
16. [Funding](#funding)
17. [Risks](#risks)
18. [Growth and exit](#growth-and-exit)

## The idea in one minute

Many Indian farmers sell through middlemen, who take a large share of the final price. AgroBid lets a farmer put a harvest up for auction online for a fixed time. Shops, wholesalers and consumers bid on it, and the highest bidder buys it directly from the farmer.

Every crop has a baseline price, so an auction can only push the price up from there. AgroBid takes a small fee, shown openly.

**Mission:** be the farmer's companion, and make sure every farmer is paid fairly for their work.

## The problem

- **Middlemen set the price.** Farmers often have little say in what their crop sells for.
- **Payment can be late.** Commission agents at mandis (regulated wholesale markets) do not always pay on time.
- **Good work is not rewarded.** Better produce often sells at the same rate as average produce.
- **Food is wasted.** Every extra step between farm and buyer gives fruit and vegetables more time to spoil.

## What we asked people

We ran an anonymous 10-question survey on Google Forms and removed answers that looked like spam. 63 people responded.

| Question | Result |
|---|---|
| Do middlemen play a major role in farmers not getting a fair share? | 92.1% yes |
| Would teaching farmers cost analysis help them demand a better price? | 96.8% yes |
| Should better farming practices earn a slightly higher price? | 92.1% yes |
| Would technology such as instant payment and an online marketplace improve the system? | 88.9% yes |
| Would farmers benefit from selling directly, without the middleman? | 61.9% yes, 30.2% maybe |

**Why farmers do not profit consistently** (people could choose several):

| Reason | Responses |
|---|---|
| Exploitation by middlemen | 49 (77.8%) |
| Seasonal failures | 40 (63.5%) |
| Little awareness of agricultural techniques | 34 (54%) |
| The mandi system not working properly | 29 (46%) |

**Who should decide prices:** unions and government together 41.3%, farmer unions 30.2%, only the farmer 19%, government alone 9.5%.

**How this shaped the product:** most people did not want one side to set prices alone. So the plan has a baseline price agreed by farmer unions and the government, with an auction on top that rewards better produce.

**Limits:** 63 online responses is a small sample, and we did not record how many were farmers. It shows interest in the idea, not proof of demand.

## The product

A website that works on phones, including on slow connections.

**For a farmer**

1. Sign up as a farmer.
2. List a crop with a photo, description, quantity, harvest date and start price.
3. Choose when the auction starts and how long it runs.
4. Wait for the auction to close.
5. Sell to the highest bidder.

**For a buyer**

1. Sign up as a buyer.
2. Browse live auctions.
3. Place a bid and track it.
4. If it is the highest at closing time, buy the crop.
5. Review the produce. The farmer can reply.

**What we promise**

- A baseline price per crop.
- A fee everyone can see before they agree to it.
- Fully digital payment, available to the farmer quickly.
- Pickup and delivery at a fixed price per kilometre.
- Local languages. The long-term goal is more than 100.

### Built so far, and still a plan

| Feature | In the app |
|---|---|
| Farmer and buyer accounts | Yes |
| Timed auctions, live bidding, bid history | Yes |
| Baseline prices and visible fee | Yes, with sample figures |
| Sales totals, purchases, reviews and replies | Yes |
| Languages | English, Hindi and Telugu |
| Accounts | Our own sign-up and login |
| Online payment | Practice version: UPI, card or cash, with no real money |
| Pickup and delivery | Yes: priced per kilometre, with order tracking. The farmer sends the goods |
| Fixed-price sales to consumers | Yes: the shop, sold by the kg |
| Warehouse stock tracking | Not yet |

## Who it is for

| Group | What they need | What they do on AgroBid |
|---|---|---|
| **Farmers** | A fairer price | Create timed auctions |
| **Food retailers and wholesalers** | Fresh stock straight from the farm | Bid on whole lots |
| **Consumers** | Fresh food in household amounts | Buy at retail prices (direct to consumer, or D2C) |

## How it makes money

1. **Transaction fees:** a small cut from the farmer when an auction completes. The app uses 2% as an example. The report did not fix a figure.
2. **D2C sales:** profit from selling produce directly to consumers.
3. **Partnerships:** deals with retail and supermarket chains.

**Example:** a farmer lists 100 kg of bananas at ₹1,850 and the winning bid is ₹2,500. At 2%, AgroBid keeps ₹50 and the farmer receives ₹2,450.

## Business model canvas

| Block | Summary |
|---|---|
| **Key partners** | Farmers, supply chain and inventory partners, supermarkets |
| **Key activities** | Building the platform, onboarding and training farmers, D2C sales, inventory management |
| **Key resources** | The website, the network of farmers and shops, the engineering team, crop price data |
| **Value** | Better prices and lower risk for farmers. Clear choice and timely delivery for buyers |
| **Customer relationships** | Help getting started, quick answers to questions, fair value on both sides |
| **Channels** | Website, social media, government programmes, word of mouth |
| **Customer segments** | Farmers, retail food vendors, consumers |
| **Cost structure** | Website, logistics and inventory, product development, winning new users |
| **Revenue streams** | Transaction fees, D2C sales, partnerships |

## The market

Figures as quoted in our 2022 report. The grain figures were credited to the Economic Survey of India 2020-21.

- India produced 296.65 million tonnes of food grain in FY20, up from 285.21 million in FY19.
- FY21 production was 303.34 million tonnes, above a target of 301 million.
- The FY22 target was 307.31 million tonnes.

**Agricultural exports from India (US$ billion)**

| FY16 | FY17 | FY18 | FY19 | FY20 | FY21 |
|---|---|---|---|---|---|
| 32.08 | 33.87 | 38.21 | 38.54 | 35.09 | 41.25 |

## Competition

| Competitor | What it does | How AgroBid differs |
|---|---|---|
| **Arya.ag** | Grain commerce platform with farmgate storage and finance | Focuses on open, timed auctions, including fresh produce |
| **eNAM** | Government online market linking mandis across India | Farmers list directly, and consumers can buy too |

## Reaching customers

**Before and during launch**

- Meet farmers and merchants in person, and share recorded interviews with permission.
- Give early users discounts and free samples.
- Hold a virtual launch event and show demos at expos.
- Ask for feedback through opt-in surveys and calls.

**Ongoing**

- Short video, social media, newspaper, magazine and television advertising.
- Testimonials from real users.
- A distributor for each district, with quarterly targets.

**Partnerships**

- **Government:** farmers already know and trust it, so joint promotion would carry weight.
- **Supermarket chains:** to bring in regular, larger buyers.

## Operations

**Location.** Headquarters in Vellore, Tamil Nadu. Distribution centres of about 500 to 700 sq ft, and warehouses of at least 10,000 sq ft on city outskirts, where space is cheaper. The website runs all week. Warehouses run Monday to Saturday.

**Quality control.** Farmers grow the produce and AgroBid checks it by hand for freshness, rot, quantity, infestation and infection.

**Inventory.** First in, first out, with regular audits, demand forecasts and a stock controller.

**Selling and delivery.** Online through the website, and offline through our own shops selling everyday items such as potatoes and tomatoes. Delivery across India, with refunds for unhappy customers.

**Emergencies.** Fire exits, extinguishers and announcement systems at every site, with staff trained in fire safety and first aid. Business data is kept on a managed cloud service.

## Technology

The MERN stack:

```mermaid
flowchart LR
  A["React and Material UI<br/>what people see"] <--> B["Node.js and Express<br/>rules and accounts"] <--> C["MongoDB<br/>stored data"]
```

See the [README](../README.md) for how to run it.

## Team structure

| Role | Responsibility |
|---|---|
| Chief Executive Officer | Strategy, culture, senior team, where money goes |
| Chief Technical Officer | Technology choices, hiring developers |
| Chief Operating Officer | Daily operations and policies |
| Research and development | New products and features |
| Finance | Budget and capital |
| Regulatory and marketing | Legal matters and advertising |
| Product development | Building the product |

Investors provide capital, advise on the business plan and help manage risk.

## Rules and licences

From our 2022 research. Check current rules before relying on this.

- **FSSAI licence** for selling food.
- **GST registration** above the turnover limit (₹20 lakh in most states, ₹10 lakh in special category states, as quoted in the report).
- **Partnership deed registration** and **income tax**.
- **Weights and measures** calibration.
- **Electricity connection**, and factory rules once staff numbers pass the legal limit.

## Costs

1 lakh is 1,00,000 and 1 crore is 1,00,00,000.

### Start-up costs

| Item | ₹ |
|---|---:|
| Inventory | 20,00,000 |
| Building and contents | 12,00,000 |
| Wages | 8,20,000 |
| Training | 5,00,000 |
| Marketing and advertising | 5,00,000 |
| Utility connections | 2,60,000 |
| Licences | 75,000 |
| Insurance | 65,000 |
| Permits | 60,000 |
| Rental lease | 40,000 |
| Rental release | 35,000 |
| Patents and trademarks | 29,000 |
| Stationery and supplies | 11,000 |
| Internet connection | 10,000 |
| Phone connections | 8,700 |
| Business name | 6,500 |
| Domain name | 6,000 |
| **Total** | **56,26,200** |

### Capital and equipment

| Item | ₹ |
|---|---:|
| Start-up capital | 1,20,00,000 |
| Furniture | 7,00,000 |
| Computer equipment | 2,50,000 |
| Security system | 32,000 |
| Phones | 7,000 |
| **Total** | **1,29,89,000** |

**Together: ₹1,86,15,200**, or about ₹1.86 crore.

### Each warehouse

| Equipment | ₹ |
|---|---:|
| Security systems | 1,22,000 |
| Computers | 90,000 |
| Industrial weighing machines | 30,000 |
| Monitors | 25,000 |
| **Total** | **2,67,000** |

| Setting up | ₹ |
|---|---:|
| Building or real estate | 50,000 |
| Other expenses | 17,000 |
| Location expenses | 15,000 |
| Working capital | 12,000 |
| Leasehold improvements | 10,000 |
| **Total** | **1,04,000** |

The report did not include a revenue forecast or a break-even date. Those would be the next things to work out.

## Funding

- **Incubator:** VIT Technology Business Incubator (VITTBI).
- **Crowdfunding:** Kickstarter and Indiegogo.
- **Angel investors** interested in agriculture.
- **Government schemes:** Venture Capital Scheme for Agri-Business Development, Raw Material Assistance, Rashtriya Krishi Vikas Yojana, SIP-EIT (international patent support) and ASPIRE.

## Risks

| Risk | Likelihood | Impact | Response |
|---|---|---|---|
| Not enough good staff | Likely | High | A clear mission and strong culture |
| Weak sales or thin margins | Highly likely | High | An experienced sales team, fair prices, seasonal offers |
| Small market share | Highly likely | High | Study the market and what customers need |
| Running out of money | Highly likely | High | Aim for break-even and reinvest profit |
| Existing competitors | Likely | Medium | A strong launch and regular updates |
| Others copying the idea | Likely | High | A strong brand and legal protection |

Two more are specific to our users: some farmers are not comfortable with technology, and some may not want to change how they sell. In-person training, a simple design and local languages are our answer to both.

## Growth and exit

**Done during the course:** business model canvas, survey, minimum viable product, first round of testing, funding plan, and a study of tax and legal rules.

**Next:** open in all metro cities, offer franchises, widen the product range and improve from customer feedback.

**Later:** short loans to farmers at low interest. Within 10 to 15 years, organic waste disposal for large events, agricultural manure and alternative energy.

**Exit options**

1. **Merger or acquisition** by a larger agriculture company. This is the most likely route.
2. **Licensing** the product to other agriculture companies.
3. **Liquidation**, selling the assets if the business cannot continue.
