import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-lov-vinculaciones',
  templateUrl: 'lov.vinculaciones.html',
  standalone: true,
  imports: [SharedModule]
})
export class LovVinculacionesComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public listasvinculados: any = [];
  public itemSeleccionado: any;

  @Output() eventoVinculaciones = new EventEmitter();
  displayLov = false;



  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TPERVINCULACIONESLEGALES', 'LOVVINCULACIONES', false, false);
  }

  ngOnInit() {
    super.initLov(this.formFiltros);
    this.componentehijo = this;
    // En los lov va 0 para no grabar log de transaccion.
    this.rqConsulta.grabarlog = '0';
    this.itemSeleccionado = null;
  }

  consultar() {
    this.rqConsulta.CODIGOCONSULTA = 'LOVVINCULACIONES';
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.crearDtoConsulta();
    this.rqConsulta.cpersona = this.mcampos.cpersona;
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'nombre', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.setCantidad(15);
    this.addConsulta(consulta);
    return consulta;
  }



  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }




  /*public postCommit(resp: any) {
      this.enproceso = false;
      this.consultar();
  }*/



  public seleccionaRegistro(evento) {
    this.eventoVinculaciones.emit({ registro: this.itemSeleccionado });
    // para oculatar el dialogo.
    this.displayLov = false;
  }

  showDialog() {
    this.displayLov = true;
  }

  /*public ejecutarCons(event) {
      this.consultar();
  }*/

  cambiaCheckVinculacionesFamiliares(reg) {
    if (reg.seleccionado) {
      for (const item of this.lregistros) {
        if (item.cpersonavinc !== reg.cpersonavinc) {
          item.seleccionado = false;
        }
      }
      this.registrarVerificacionListasVinculados();
    }


  }

  registrarVerificacionListasVinculados(): void {
    let existeSeleccionado = false;
    this.itemSeleccionado = null;
    for (const item of this.lregistros) {
      if (item.seleccionado) {
        existeSeleccionado = true;
        this.itemSeleccionado = item;
        this.itemSeleccionado.cautorizacionvinc = this.mcampos.cautorizacionvinc;
        break;
      }
    }

    if (!existeSeleccionado) {
      this.mostrarMensajeError('DEBE ELEGIR UNA VINCULACION FAMILIAR');
      return;
    }


  }

  encerarFiltros() {
    this.mfiltros.pk_cpersona = null;
    this.mfiltros.identificacion = null;
    this.mfiltros.nombre = null;
    this.lregistros = [];
  }

  closeDialog() {
    this.displayLov = false;
  }

}
