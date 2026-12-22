import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import User from '../models/User';
import { reverseGeocode } from '../services/locationService';

export const updateLocation = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { latitude, longitude } = req.body as { latitude: unknown; longitude: unknown };

    // ISSUE 1: Validate coordinates before doing anything
    if (
      typeof latitude  !== 'number' || typeof longitude !== 'number' ||
      isNaN(latitude)  || isNaN(longitude) ||
      latitude  < -90  || latitude  > 90 ||
      longitude < -180 || longitude > 180
    ) {
      res.status(400).json({ message: 'latitude and longitude must be valid numbers (-90–90, -180–180)' });
      return;
    }

    // ISSUE 2: Reverse geocode → get full address including street
    const geo = await reverseGeocode(latitude, longitude);

    const locationData = {
      latitude,
      longitude,
      city        : geo.city,
      area        : geo.area,
      street      : geo.street,
      pincode     : geo.pincode,
      state       : geo.state,
      country     : geo.country,
      fullAddress : geo.fullAddress,
      displayName : geo.displayName,
      shortName   : geo.shortName,
      updatedAt   : new Date(),
    };

    const user = await User.findByIdAndUpdate(
      req.user!.id,
      { location: locationData },
      { new: true }
    ).select('-password');

    res.json({
      message : 'Location updated',
      location: user?.location,
      geo,                     // frontend reads geo.fullAddress / geo.displayName
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update location', error });
  }
};

export const getAllLocations = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const users = await User.find({ 'location.latitude': { $exists: true } })
      .select('name email location createdAt');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch locations', error });
  }
};
