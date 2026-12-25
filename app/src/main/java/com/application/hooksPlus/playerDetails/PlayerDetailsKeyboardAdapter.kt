package com.application.hooksPlus.playerDetails

import android.view.LayoutInflater
import android.view.ViewGroup
import android.widget.ImageView
import android.widget.LinearLayout
import androidx.core.content.ContextCompat
import androidx.recyclerview.widget.RecyclerView
import com.application.hooksPlus.databinding.KeyContainerBinding
import com.application.hooksPlus.support.*

class PlayerDetailsKeyboardAdapter(
    val playerArguments: IntentArguments.PlayerInfo
) : RecyclerView.Adapter<PlayerDetailsKeyboardAdapter.ViewHolder>() {
    lateinit var letterHashMap: List<Pair<String, Int>>

    class ViewHolder(binding: KeyContainerBinding) : RecyclerView.ViewHolder(binding.root) {
        val item: ImageView = binding.key.letterImageView
        val itemRightLayout: LinearLayout = binding.rightMarker
        val itemLeftLayout: LinearLayout = binding.leftMarker
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
        letterHashMap = playerArguments.matchResultInfo.letterHashMap.toList()
        val binding = KeyContainerBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return ViewHolder(binding)
    }

    override fun getItemCount(): Int = playerArguments.matchResultInfo.letterHashMap.size

    @ExperimentalStdlibApi
    override fun onBindViewHolder(holder: ViewHolder, position: Int) {
        holder.item.apply {
            setImageDrawable(
                ContextCompat.getDrawable(
                    holder.item.context,
                    letterHashMap[position].second
                )
            )
            playerArguments.matchResultInfo.keyboardColorListLeft[letterHashMap[position].first]?.let {
                holder.itemLeftLayout.setBackgroundColor(
                    it
                )
            }
            playerArguments.matchResultInfo.keyboardColorListRight[letterHashMap[position].first]?.let {
                holder.itemRightLayout.setBackgroundColor(
                    it
                )
            }
        }
    }
}