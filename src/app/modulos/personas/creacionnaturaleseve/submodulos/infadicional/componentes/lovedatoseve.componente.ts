import { Component, OnInit, Output, EventEmitter, ViewChild, HostListener, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { SharedModule } from '@cima/util/shared/shared.module';
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
import { environment } from 'src/environments/environment';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { AccionesEditarComponent } from '@cima/util/shared/componentes/accionesEditar.componente';

@Component({
  selector: 'app-lov-personas-eve',
  templateUrl: 'lovedatoseve.html',
  standalone: true,
  imports: [SharedModule],
})
export class LovPersonaEveComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Output() eventoCliente = new EventEmitter();
  @Output() eventoFinConsulta = new EventEmitter<Number>();
  @Output() eventoPostQuery = new EventEmitter<any>();

  displayLov = false;
  cuenta = "";
  mostrarCuenta = false;
  editarFormulario = true;
  public cedula = null;

  private sentenciaEmisor: string = 'in(select e.cpersona from TtesEmisor e)'; // solo para casos de emisores

  consultaAlertasFatca: boolean = false;

  constructor(router: Router, appService: AppService, public alertService: AlertService) {
    //super(router, appService, 'TperPersonaDetalle', 'LOVPERSONA', false);
    super(router, appService, 'TperDatosPersonalesEve', 'TPERDATOSPERSONALESEVE', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.initLov(this.formFiltros);
    this.rqConsulta.grabarlog = '0';
  }

  // ABRIR EL DIALOGO
  showDialog() {
    this.displayLov = true;
  }

  // CONSULTAR POR CEDULA
  consultar() {

    if (this.estaVacio(this.mfiltrosigual.identificacion)) {
      this.mostrarMensajeError('INGRESE LA CÉDULA');
      return;
    }

    const rqConsulta: any = new Object();

    rqConsulta.CODIGOCONSULTA = 'DATOSEVE';
    rqConsulta.cedula = this.mfiltrosigual.identificacion;
    rqConsulta.grabarlog = '0';
    rqConsulta.cmodulo = 3;
    rqConsulta.ctransaccion = 5050;

    this.appService.dtoServicios.ejecutarConsultaRest(
      rqConsulta,
      {
        tabindex: this.tabindex,
        baseurl: environment.ZIMA_CORE_API
      }
    ).subscribe(
      resp => {

        this.appService.dtoServicios.llenarMensaje(
          this.tabid,
          resp,
          { muestraexito: false }
        );

        if (resp.cod === 'OK') {
          this.postQuery(resp);
        }

      },
      error => {
        this.appService.dtoServicios.manejoError(this.tabid, error);
      }
    );
  }

  // CARGAR LA TABLA
  public postQuery(resp: any) {

    this.lregistros = [];

    if (resp.DATOSPERSONALESEVE != null) {
      this.lregistros = [resp.DATOSPERSONALESEVE];
    }

    this.eventoFinConsulta.emit(this.lregistros.length);
    this.eventoPostQuery.emit(this.lregistros);
  }

  // SELECCIONAR REGISTRO
  public seleccionaRegistro(evento) {
    this.eventoCliente.emit({ registro: evento.data });

    this.lregistros = [];
    this.mfiltrosigual.identificacion = '';
    this.displayLov = false;


  }

}
