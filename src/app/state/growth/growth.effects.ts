// ============================================
// GROWTH STATE EFFECTS
// Admin Growth NgRx Effects
// ============================================

import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, catchError, switchMap, mergeMap } from 'rxjs/operators';
import { AdminGrowthService } from '../../core/services/admin-growth.service';
import * as GrowthActions from './growth.actions';

@Injectable()
export class GrowthEffects {
  private actions$ = inject(Actions);
  private growthService = inject(AdminGrowthService);

  // ============================================
  // FEATURED SELLER EFFECTS
  // ============================================

  loadFeaturedSellers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GrowthActions.loadFeaturedSellers),
      switchMap(({ filters }) =>
        this.growthService.getFeaturedSellers(filters).pipe(
          map((response: any) =>
            GrowthActions.loadFeaturedSellersSuccess({
              featuredSellers: response.data?.featuredSellers || [],
              pagination: response.data?.pagination || null
            })
          ),
          catchError((error) =>
            of(GrowthActions.loadFeaturedSellersFailure({
              error: error?.error?.message || 'Failed to load featured sellers'
            }))
          )
        )
      )
    )
  );

  featureSeller$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GrowthActions.featureSeller),
      mergeMap(({ sellerId, data }) =>
        this.growthService.featureSeller(sellerId, data).pipe(
          map((response: any) =>
            GrowthActions.featureSellerSuccess({
              featuredSeller: response.data?.featuredSeller
            })
          ),
          catchError((error) =>
            of(GrowthActions.featureSellerFailure({
              error: error?.error?.message || 'Failed to feature seller'
            }))
          )
        )
      )
    )
  );

  removeFeaturedSeller$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GrowthActions.removeFeaturedSeller),
      mergeMap(({ id, reason }) =>
        this.growthService.removeFeaturedSeller(id, { reason: reason || 'Removed by admin' }).pipe(
          map(() =>
            GrowthActions.removeFeaturedSellerSuccess({ id })
          ),
          catchError((error) =>
            of(GrowthActions.removeFeaturedSellerFailure({
              error: error?.error?.message || 'Failed to remove featured seller'
            }))
          )
        )
      )
    )
  );

  updateFeaturedSeller$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GrowthActions.updateFeaturedSeller),
      mergeMap(({ id, data }) =>
        this.growthService.featureSeller(id, data).pipe(
          map((response: any) =>
            GrowthActions.updateFeaturedSellerSuccess({
              featuredSeller: response.data?.featuredSeller
            })
          ),
          catchError((error) =>
            of(GrowthActions.updateFeaturedSellerFailure({
              error: error?.error?.message || 'Failed to update featured seller'
            }))
          )
        )
      )
    )
  );

  boostSeller$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GrowthActions.boostSeller),
      mergeMap(({ sellerId, data }) =>
        this.growthService.boostSeller(sellerId, data).pipe(
          map((response: any) =>
            GrowthActions.boostSellerSuccess({
              sellerId,
              boost: response.data?.boost
            })
          ),
          catchError((error) =>
            of(GrowthActions.boostSellerFailure({
              error: error?.error?.message || 'Failed to boost seller'
            }))
          )
        )
      )
    )
  );

  // ============================================
  // CAMPAIGN EFFECTS
  // ============================================

  loadCampaigns$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GrowthActions.loadCampaigns),
      switchMap(({ filters }) =>
        this.growthService.getCampaigns(filters).pipe(
          map((response: any) =>
            GrowthActions.loadCampaignsSuccess({
              campaigns: response.data?.campaigns || [],
              pagination: response.data?.pagination || null
            })
          ),
          catchError((error) =>
            of(GrowthActions.loadCampaignsFailure({
              error: error?.error?.message || 'Failed to load campaigns'
            }))
          )
        )
      )
    )
  );

  loadCampaignById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GrowthActions.loadCampaignById),
      switchMap(({ campaignId }) =>
        this.growthService.getCampaignById(campaignId).pipe(
          map((response: any) =>
            GrowthActions.loadCampaignByIdSuccess({
              campaign: response.data?.campaign
            })
          ),
          catchError((error) =>
            of(GrowthActions.loadCampaignByIdFailure({
              error: error?.error?.message || 'Failed to load campaign details'
            }))
          )
        )
      )
    )
  );

  createCampaign$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GrowthActions.createCampaign),
      mergeMap(({ data }) =>
        this.growthService.createCampaign(data).pipe(
          map((response: any) =>
            GrowthActions.createCampaignSuccess({
              campaign: response.data?.campaign
            })
          ),
          catchError((error) =>
            of(GrowthActions.createCampaignFailure({
              error: error?.error?.message || 'Failed to create campaign'
            }))
          )
        )
      )
    )
  );

  updateCampaign$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GrowthActions.updateCampaign),
      mergeMap(({ campaignId, data }) =>
        this.growthService.updateCampaign(campaignId, data).pipe(
          map((response: any) =>
            GrowthActions.updateCampaignSuccess({
              campaign: response.data?.campaign
            })
          ),
          catchError((error) =>
            of(GrowthActions.updateCampaignFailure({
              error: error?.error?.message || 'Failed to update campaign'
            }))
          )
        )
      )
    )
  );

  deleteCampaign$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GrowthActions.deleteCampaign),
      mergeMap(({ campaignId }) =>
        this.growthService.deleteCampaign(campaignId).pipe(
          map(() =>
            GrowthActions.deleteCampaignSuccess({ campaignId })
          ),
          catchError((error) =>
            of(GrowthActions.deleteCampaignFailure({
              error: error?.error?.message || 'Failed to delete campaign'
            }))
          )
        )
      )
    )
  );

  // ============================================
  // INSIGHTS EFFECTS
  // ============================================

  loadGrowthInsights$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GrowthActions.loadGrowthInsights),
      switchMap(() =>
        this.growthService.getGrowthInsights().pipe(
          map((response: any) =>
            GrowthActions.loadGrowthInsightsSuccess({
              insights: response.data?.insights || null,
              stats: response.data?.stats || null
            })
          ),
          catchError((error) =>
            of(GrowthActions.loadGrowthInsightsFailure({
              error: error?.error?.message || 'Failed to load growth insights'
            }))
          )
        )
      )
    )
  );

  loadGrowthOpportunities$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GrowthActions.loadGrowthOpportunities),
      switchMap(() =>
        this.growthService.getGrowthOpportunities().pipe(
          map((response: any) =>
            GrowthActions.loadGrowthOpportunitiesSuccess({
              opportunities: response.data?.opportunities || []
            })
          ),
          catchError((error) =>
            of(GrowthActions.loadGrowthOpportunitiesFailure({
              error: error?.error?.message || 'Failed to load growth opportunities'
            }))
          )
        )
      )
    )
  );

  // ============================================
  // BULK OPERATIONS
  // ============================================

  bulkPromoteSellers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GrowthActions.bulkPromoteSellers),
      mergeMap(({ data }) =>
        this.growthService.bulkPromoteSellers(data).pipe(
          map((response: any) =>
            GrowthActions.bulkPromoteSellersSuccess({
              result: response.data
            })
          ),
          catchError((error) =>
            of(GrowthActions.bulkPromoteSellersFailure({
              error: error?.error?.message || 'Failed to bulk promote sellers'
            }))
          )
        )
      )
    )
  );
}
