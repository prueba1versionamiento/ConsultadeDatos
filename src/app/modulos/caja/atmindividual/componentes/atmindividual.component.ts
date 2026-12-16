import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { CardModule } from 'primeng/card';



@Component({
  selector: 'app-atmindividual',
  templateUrl: 'atmindividual.html',
  standalone: true,
  imports: [SharedModule, CardModule],
})
export class AtmIndividualComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('tabla', { static: false }) tabla: ElementRef;
  @ViewChild('efectivo') inputEfectivo;
  @ViewChild('efectivolabel') labelEfectivo;
  consultaRubros = true;

  public total = 0;

  public cajero = {};
  fechaInicioEntero = null;
  fechainicio: Date;
  fechafin = new Date();

  mostrardetalleatm = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'DtoRubro', 'RUBROS', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
    this.consultar();
  }

  ngAfterViewInit() {
  }

  actualizar() {
    super.actualizar();
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (resp.DISPOSITIVO != undefined && resp.DISPOSITIVO != null) {
      this.rqMantenimiento.nombreatm = resp.DISPOSITIVO.pk.cdispositivo;
    }
    if (resp.TGENPARAMETROS != undefined && resp.TGENPARAMETROS != null) {
      this.fechaInicioEntero = resp.TGENPARAMETROS.texto;
    }

    if (resp.TGENSINCRONIZACIONATM != undefined && resp.TGENSINCRONIZACIONATM != null) {
      if (resp.TGENSINCRONIZACIONATM.length > 0) {
        this.fechaInicioEntero = (resp.TGENSINCRONIZACIONATM[0].fechafin + 1).toString();
      }
    }

    let usingSpread = [...this.fechaInicioEntero];
    let anio = this.fechaInicioEntero.substring(0, 4);
    let mes = this.fechaInicioEntero.substring(4, 6);
    let dia = this.fechaInicioEntero.substring(6, 8);
    let hora = this.fechaInicioEntero.substring(8, 10);
    let minuto = this.fechaInicioEntero.substring(10, 12);
    let segundo = this.fechaInicioEntero.substring(12, 14);
    let fecha = new Date(parseInt(anio), parseInt(mes) - 1, parseInt(dia));
    fecha.setHours(parseInt(hora), parseInt(minuto), parseInt(segundo));

    this.fechainicio = fecha;
  }

  public crearDtoConsulta() {

    let filtroEspecial = {
      "t.cusuario=": this.appService.dtoServicios.mradicacion.cusuario
    }
    const CONSULTADISPOSITIVO = super.crearConsulta("TsegDispositivo ", 'N', 't.pk.cdispositivo', null, filtroEspecial, null);

    this.addConsultaPorAlias("DISPOSITIVO", CONSULTADISPOSITIVO);

    let filtroEspecialSIncronizacion = {
      "t.pk.cdispositivo=": "(select i.pk.cdispositivo from TsegDispositivo i where i.cusuario=  " + this.appService.dtoServicios.mradicacion.cusuario + ")",
      "t.registrosprocesados ": " is not null ",
      "t.fechafin ": " is not null "
    }
    const CONSULDETALLE = super.crearConsulta("TgenSincronizacionAtm ", 'Y', 't.fechafin desc', null, filtroEspecialSIncronizacion, null);
    CONSULDETALLE.cantidad = 1;
    this.addConsultaPorAlias("TGENSINCRONIZACIONATM", CONSULDETALLE);

    const mfiltroparametros = {};
    mfiltroparametros['pk.codigo'] = 'FECHA-INICIO-SINCR-ATM';
    const consultaParamMontoMaximo = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltroparametros, null);
    this.addConsultaPorAlias('TGENPARAMETROS', consultaParamMontoMaximo);


  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {





    this.lmantenimiento = []; // Encerar Mantenimiento


    let fechaentero = this.fechaToInteger(this.fechafin);
    let horaentero = this.obtenerhora(this.fechafin)
    this.rqMantenimiento.fechafin = fechaentero + horaentero
    this.crearDtoMantenimiento();
    super.grabar({ multiplecommit: false });
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1, true);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    if (resp.detalleatm != undefined && resp.detalleatm != null) {
      this.cajero = resp.detalleatm;
      this.mostrardetalleatm = true
    }




  }



  public sumaTotal() {
    this.total = 0;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const item = this.lregistros[i];
        if (!this.estaVacio(item.monto) && !isNaN(item.monto)) {
          this.total += parseFloat(item.monto);
        }
      }
    }
    this.total = parseFloat(this.total.toFixed(2));
  }


  /*****Limpiar Campos *****/
  handleClear() {
    this.rqMantenimiento.comentario = '';
    this.inputEfectivo.nativeElement.value = '';
    this.total = 0;
  }
  /**** Fin de Limpiar Campos*** */

  obtenerhora(fecha: Date) {
    let horaNumero = "";
    let hora = fecha.getHours();
    let minuto = fecha.getMinutes();
    let segundo = fecha.getSeconds();
    if (hora <= 9)
      horaNumero = horaNumero + "0" + hora;
    else
      horaNumero = horaNumero + hora;

    if (minuto <= 9)
      horaNumero = horaNumero + "0" + minuto;
    else
      horaNumero = horaNumero + minuto;


    if (segundo <= 9)
      horaNumero = horaNumero + "0" + segundo;
    else
      horaNumero = horaNumero + segundo;




    console.log("gdhdghs")
    return horaNumero;
  }

}
