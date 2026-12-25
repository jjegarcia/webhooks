package com.application.hooksPlus.roomDetails

import android.content.Intent
import androidx.appcompat.app.AppCompatActivity
import android.os.Bundle
import android.os.Parcelable
import android.view.View
import com.application.hooksPlus.databinding.ActivityRoomDetailsBinding
import com.application.hooksPlus.playerDetails.PlayerDetailsActivity
import com.application.hooksPlus.support.IntentArguments.*
import com.application.hooksPlus.support.ListenerInterface

class RoomDetailsActivity : AppCompatActivity(), ListenerInterface {
    private lateinit var binding: ActivityRoomDetailsBinding
    lateinit var roomDetailsViewModel: RoomDetailsViewModel
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val roomDetailsArguments = intent.getParcelableExtra<RoomInfo>("roomID")
        val displayPlayerDetails = intent.getBooleanExtra("displayPlayerDetails", false)
        roomDetailsViewModel = roomDetailsArguments?.let { RoomDetailsViewModel(roomDetailsArguments = it, displayPlayerDetails = displayPlayerDetails) }!!
        binding = ActivityRoomDetailsBinding.inflate(layoutInflater)
        binding.apply {
            setContentView(root)
            viewModel = roomDetailsViewModel
            lifecycleOwner = this@RoomDetailsActivity
        }
        roomDetailsViewModel.initialiseRoomDetails(context = this, roomDetailsRecyclerView = binding.roomsDetailsRecyclerView)
    }

    override fun back(view: View) {
        finish()
    }

    override fun callNextActivity(view: View, intentArguments: Parcelable) {
        val intent = Intent(this, PlayerDetailsActivity::class.java).putExtra(
            "playerDetails",
            intentArguments
        )
        this.startActivity(intent)
    }

    override fun callNextActivity(view: View, intentArguments: Parcelable, displayPlayerDetails: Boolean) {}
}