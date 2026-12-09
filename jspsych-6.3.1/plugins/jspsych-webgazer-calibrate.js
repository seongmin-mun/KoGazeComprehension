/**
 * jspsych-webgazer-calibrate
 * Josh de Leeuw
 **/

jsPsych.plugins["webgazer-calibrate"] = (function() {

    var plugin = {};

    plugin.info = {
      name: 'webgazer-calibrate',
      description: '',
      parameters: {
        calibration_points: {
          type: jsPsych.plugins.parameterType.INT,
          default: [[10,10], [10,50], [10,90], [50,10], [50,50], [50,90], [90,10], [90,50], [90,90]]
        },
        calibration_mode: {
          type: jsPsych.plugins.parameterType.STRING,
          default: 'click', // options: 'click', 'view'
        },
        point_size:{
          type: jsPsych.plugins.parameterType.INT,
          default: 20
        },
        repetitions_per_point: {
          type: jsPsych.plugins.parameterType.INT,
          default: 1
        },
        randomize_calibration_order: {
          type: jsPsych.plugins.parameterType.BOOL,
          default: false
        },
        time_to_saccade: {
          type: jsPsych.plugins.parameterType.INT,
          default: 1000
        },
        time_per_point: {
          type: jsPsych.plugins.parameterType.STRING,
          default: 1000
        },
        use_gif: {
          type: jsPsych.plugins.parameterType.BOOL,
          default: false
        },
        gif_source: {
          type: jsPsych.plugins.parameterType.STRING,
          default: 'media/img/rilakuma.gif',
        },
        use_audio: {
          type: jsPsych.plugins.parameterType.BOOL,
          default: false
        },
        audio_source: {
          type: jsPsych.plugins.parameterType.STRING,
          default: 'media/audio/ding.wav',
        }
      }
    }

    plugin.trial = function(display_element, trial) {

      document.body.style.cursor = 'none';

      if(trial.use_audio){
        audioElement = document.createElement('audio');
        audioElement.setAttribute('preload','auto');
        audioElement.setAttribute('src', trial.audio_source);
        audioElement.setAttribute('autoplay', 'autoplay');
        audioElement.loop=true;
      }

      var html = `
        <div id='webgazer-calibrate-container' style='position: relative; width:100vw; height:100vh'>
        </div>`

      display_element.innerHTML = html;

      var wg_container = display_element.querySelector('#webgazer-calibrate-container');

      var reps_completed = 0;
      var points_completed = -1;
      var cal_points = null;



      var calculateSum = (arr) => {
          return arr.reduce((total, current) => {
              return total + current;
          }, 0);
      }

      var scores = [];
      var trialNum = 0
      function scoreCount(num){
        scores.push(num);
        console.log(scores);
        trialNum ++;
      }

      function reSetHTML(){
        display_element.innerHTML = html;
        var wg_container = display_element.querySelector('#webgazer-calibrate-container');
      }

      function sleep(ms) {
        const wakeUpTime = Date.now() + ms;
        while (Date.now() < wakeUpTime) {}
      }


      function trialAnounce(){
        setTimeout(function() {
          wg_container.innerHTML = '<div id="calibration-point" style="width:50px; height:50px; border-radius:5px; border: 1px solid #000; background-color: #333; position: absolute; left:50%; top:50%;"></div>';
        }, 1000)
      }

      calibrate();

      function calibrate(){

        jsPsych.extensions['webgazer'].pause();
        jsPsych.extensions['webgazer'].hideVideo();
        jsPsych.extensions['webgazer'].hidePredictions();

        // kill any remaining setTimeout handlers
        jsPsych.pluginAPI.clearAllTimeouts();

        audioElement.pause();
        audioElement.currentTime = 0;

        // var html = `
        //   <div id='webgazer-calibrate-container' style='position: relative; width:100vw; height:100vh'>
        //   </div>`
        //
        // display_element.innerHTML = html;
        //
        // var wg_container = display_element.querySelector('#webgazer-calibrate-container');

        // display_element.innerHTML = '';





        jsPsych.extensions['webgazer'].resume();
        if(trial.calibration_mode == 'click'){
          jsPsych.extensions['webgazer'].startMouseCalibration();
        }
        //수정 부분: - eyePoint 보여주기
        jsPsych.extensions['webgazer'].showPredictions();
        next_calibration_round();

      }

      function next_calibration_round(){

        if(trial.randomize_calibration_order){
          cal_points = jsPsych.randomization.shuffle(trial.calibration_points);
        } else {
          cal_points = trial.calibration_points;
        }
        points_completed = -1;
        next_calibration_point();
      }

      function next_calibration_point(){
        points_completed++;

        console.log(trialNum);

        if (calculateSum(scores) < 8){
          if(trialNum == 10){
            setTimeout(function() {
              jsPsych.extensions['webgazer'].hidePredictions();
              wg_container.innerHTML = '<div id="calibration-point" style="padding-top:30%; text-align: center;"><p>다시 한번 해볼까요?<\p></div>';
            }, 2700)
          }
        }




        if (calculateSum(scores) < 8){
          if(trialNum == 11){
            jsPsych.extensions['webgazer'].hidePredictions();
            sleep(4000);
            jsPsych.extensions['webgazer'].showPredictions();
          }
        }

        if(points_completed == cal_points.length){
          reps_completed++;
          // next_calibration_round();
          if(scores.length == 11){
          // if(reps_completed == trial.repetitions_per_point){
            console.log(calculateSum(scores))
            if (calculateSum(scores) < 8){
              // stopPropagation();
              // reSetHTML();
              // trialAnounce();
              // reSetHTML();

              // setTimeout(function() {
              //   wg_container.innerHTML = '<div id="calibration-point" style="width:50px; height:50px; border-radius:5px; border: 1px solid #000; background-color: #333; position: absolute; left:50%; top:50%;"></div>';
              //   sleep(3000);
              // }, 4000)

              // setTimeout(function() {
              //   wg_container.innerHTML = '<div id="calibration-point" style="width:50px; height:50px; border-radius:5px; border: 1px solid #000; background-color: #333; position: absolute; left:50%; top:50%;"></div>';
              // }, 4000)


              scores = [];
              trialNum = 0;
              calibrate();
              // sleep(3000);
            } else {
              calibration_done();
            }
          } else {
            next_calibration_round();
          }
        } else {

          var pt = cal_points[points_completed];

          calibration_display_gaze_only(pt);
          console.log("pt : ", pt)
        }

      }

      function calibration_display_gaze_only(pt){



        if(trial.use_gif){
          var pt_html = `<img src="`+trial.gif_source+`" id="calibration-point" style="width:${trial.point_size*10}px; position: absolute; transform: translate(-50%, -50%); left:${pt[0]}%; top:${pt[1]}%;"/>`
        }else{
          var pt_html = `<div id="calibration-point" style="width:${trial.point_size}px; height:${trial.point_size}px; border-radius:${trial.point_size}px; border: 1px solid #000; background-color: #333; position: absolute; left:${pt[0]}%; top:${pt[1]}%;"></div>`
        }

        wg_container.innerHTML = pt_html;


        var pt_dom = wg_container.querySelector('#calibration-point');

        if(trial.calibration_mode == 'click'){
          pt_dom.style.cursor = 'pointer';
          pt_dom.addEventListener('click', function(){
            next_calibration_point();
          })
        }

        if(trial.calibration_mode == 'view'){

          if(trial.use_audio){audioElement.play();}

          var br = pt_dom.getBoundingClientRect();
          var x = br.left + br.width / 2;
          var y = br.top + br.height / 2;


          // console.log(jsPsych.extensions['webgazer'].getCurrentPrediction().y);
          // if (prediction) {
          // 	var xp = prediction.x;
          // 	var yp = prediction.y;
          //
          //   console.log(xp)
          //   console.log(yp)
          // }



          var pt_start_cal = performance.now() + trial.time_to_saccade;
          var pt_finish = performance.now() + trial.time_to_saccade + trial.time_per_point;

          // console.log("x", "y")
          // console.log(x)
          // console.log(y)
          // console.log(pt_start_cal)
          // console.log(pt_finish)

          requestAnimationFrame(function watch_dot(){

            if(performance.now() > pt_start_cal){
              jsPsych.extensions['webgazer'].calibratePoint(x,y,'click');
            }
            if(performance.now() < pt_finish){
              requestAnimationFrame(watch_dot);
            } else {

              if(trial.use_audio){
                audioElement.pause();
                audioElement.currentTime = 0;
              }
              //마지막 눈 위치 확인하는 방법
              var prediction = jsPsych.extensions['webgazer'].getCurrentPrediction();
              // var value = await prediction;
              // try {
              //   var value = await prediction;
              // } catch(e) {
              //   console.error(e);
              // }
              prediction.then((value) =>{
                // console.log("value:", value)w
                var score
                // var final_x = value.x
                // console.log("final_x: ", final_x)
                // console.log("x: ", x)
                if (x+130 > value.x && x-130 < value.x && y+130 > value.y && y-130 < value.y){
                  score = 1
                } else {
                  score = 0
                }
                scoreCount(score);
                // var final_y = value.y
                // var final_t = value.t
              })
              // console.log('final_x', value.x)

              // console.log("final_x", final_x)
              // console.log("final_y", final_y)
              // console.log("final_t", final_t)
              //
              // console.log(jsPsych.extensions['webgazer'].getCurrentPrediction());
              // console.log(jsPsych.extensions['webgazer'].getCurrentPrediction());
              // console.log(jsPsych.extensions['webgazer'].getCurrentPrediction().x);
              next_calibration_point();
            }
          })
        }
      }

      function calibration_done(){
        if(trial.calibration_mode == 'click'){
          jsPsych.extensions['webgazer'].stopMouseCalibration();
        }
        wg_container.innerHTML = "";
        end_trial();
      }

      // function to end trial when it is time
      function end_trial() {
        jsPsych.extensions['webgazer'].pause();
        jsPsych.extensions['webgazer'].hidePredictions();
        jsPsych.extensions['webgazer'].hideVideo();

        // kill any remaining setTimeout handlers
        jsPsych.pluginAPI.clearAllTimeouts();

        // gather the data to store for the trial
        var trial_data = {

        };

        // clear the display
        display_element.innerHTML = '';

        // move on to the next trial
        jsPsych.finishTrial(trial_data);

      };

    };

    return plugin;
  })();
