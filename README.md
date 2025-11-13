# PredictFlow - AI-Powered Predictive Maintenance

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-15.0-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)
![Supabase](https://img.shields.io/badge/Supabase-3.0-green?style=for-the-badge&logo=supabase)
![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)

**Real-time industrial equipment monitoring with AI-powered failure predictions**

[Features](#features) • [Quick Start](#quick-start) • [Documentation](#documentation) • [Contributing](#contributing)

</div>

---

## Overview

PredictFlow is a comprehensive predictive maintenance platform that uses LSTM neural networks to forecast equipment failures before they occur. Monitor sensor data in real-time, receive intelligent alerts, and schedule proactive maintenance to minimize downtime and costs.

### Key Features

- 🔮 **AI Predictions** - LSTM-based failure forecasting with confidence scoring
- 📊 **Real-time Dashboard** - Live equipment monitoring with WebSocket streaming
- 🚨 **Smart Alerts** - Multi-level notification system (Warning, Critical, Info)
- 📈 **Analytics** - Historical trends, health scores, and KPI tracking
- 🛡️ **Enterprise Security** - Row-level security, JWT auth, and role-based access
- 📤 **Data Export** - CSV/JSON export for external analysis

## Quick Start

### Prerequisites

- Node.js 18+
- Supabase account
- Python 3.8+ (for ML API)

### Installation

```bash
# Clone the repository
git clone https://github.com/FayssalSabri/predictflow.git
cd predictflow

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your Supabase credentials
```

### Environment Configuration

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### Database Setup

1. Navigate to your Supabase SQL Editor
2. Run the initialization script from `database/schema.sql`
3. Verify tables and RLS policies are created

### Start Development

```bash
npm run dev
# Open http://localhost:3000
```

## Architecture

```mermaid
graph TB
    A[Sensors] --> B[Data Simulator]
    B --> C[Supabase DB]
    C --> D[Next.js App]
    D --> E[LSTM API]
    E --> F[Predictions]
    F --> G[Dashboard]
    C --> H[Real-time Stream]
    H --> G
    F --> I[Alerts]
```

### Technology Stack

**Frontend**
- Next.js 15 with App Router
- TypeScript for type safety
- Tailwind CSS for styling
- Recharts for visualizations

**Backend**
- Supabase (PostgreSQL + Real-time)
- Next.js API Routes
- Python Flask (ML predictions)

**Machine Learning**
- LSTM Networks (TensorFlow/Keras)
- Time series forecasting
- Multi-variate sensor analysis


<p align="center">
  <img src="./asset/database.gif" alt="Database Schema" width="600">
</p>
## Database 

<p align="center">
  <img src="./asset/database.gif" alt="Database Schema" width="600">
</p>

```sql
-- Core tables
equipment          # Equipment metadata and thresholds
sensor_data        # Time-series sensor readings  
predictions        # AI-generated failure forecasts
notifications      # Alert system
maintenance_logs   # Maintenance history

-- Relationships
equipment (1) ←→ (∞) sensor_data
equipment (1) ←→ (∞) predictions
equipment (1) ←→ (∞) maintenance_logs
```

## API Reference

### Prediction Endpoint

```http
POST /api/predict
Content-Type: application/json

{
  "equipmentId": "uuid",
  "sensorData": [temperature, vibration, pressure, rotation_speed, voltage]
}
```

**Response**
```json
{
  "success": true,
  "prediction": {
    "failureProbability": 0.75,
    "predictedTime": "2024-01-15T10:30:00Z",
    "confidence": 0.89,
    "alertLevel": "high",
    "recommendations": ["Immediate inspection required"]
  }
}
```

### Other Endpoints

- `GET /api/health` - System health check
- `GET /api/equipment/:id/status` - Equipment status
- `POST /api/notifications` - Notification management

## Usage

### 1. Equipment Setup
- Add equipment through the dashboard
- Configure alert thresholds
- Set maintenance schedules

### 2. Data Monitoring
- View real-time sensor data
- Monitor prediction alerts
- Track equipment health scores

### 3. Maintenance Actions
- Acknowledge alerts
- Schedule maintenance
- Log completed work
- Update equipment status

## Machine Learning

### LSTM Model Architecture

```python
Sequential([
    LSTM(50, return_sequences=True, input_shape=(50, 5)),
    LSTM(50, return_sequences=False),
    Dense(25),
    Dense(1, activation='sigmoid')
])
```

### Features
- 50-timestep lookback window
- 5 sensor inputs (temperature, vibration, pressure, speed, voltage)
- Binary classification (failure/normal)
- Confidence scoring for predictions

### Performance Metrics
- Prediction Latency: <500ms
- Data Throughput: 1000+ readings/min
- Rolling Window: 6 months
- Concurrent Users: 50+

## Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### Environment Variables

Ensure all production environment variables are configured in your Vercel project settings.

### Post-Deployment
- Configure custom domain
- Enable SSL
- Set up error monitoring (Sentry)
- Configure analytics

## Testing

```bash
# Run all tests
npm test

# Test types
npm run test:unit           # Unit tests
npm run test:integration    # Integration tests
npm run test:e2e            # End-to-end tests

# Coverage report
npm run test:coverage
```

## Security

- **Authentication**: JWT-based sessions with Supabase Auth
- **Authorization**: Row Level Security (RLS) policies
- **Data Protection**: Encrypted connections, input validation
- **API Security**: Rate limiting, CSRF protection

## Performance

### Optimization Strategies
- Stateless API design for horizontal scaling
- Indexed time-series data
- Redis caching for frequent queries
- CDN for static assets

### Monitoring
- Built-in performance metrics
- Vercel Analytics integration
- Error tracking with Sentry
- Real-time health dashboard

## Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

See [CONTRIBUTING.md](CONTRIBUTING.md) for detailed guidelines.

## Support

- 📚 [Documentation](https://docs.predictflow.io)
- 🐛 [Issue Tracker](https://github.com/FayssalSabri/predictflow/issues)
- 💬 [Discord Community](https://discord.gg/predictflow)
- 📧 [Email Support](mailto:support@predictflow.io)

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

Built with excellent tools from:
- [Supabase](https://supabase.com) - Real-time database platform
- [Next.js](https://nextjs.org) - React framework
- [TensorFlow](https://tensorflow.org) - Machine learning

---

<div align="center">

**PredictFlow** - Preventing failures before they happen 🔧

Made with ❤️ by the PredictFlow Team

</div>