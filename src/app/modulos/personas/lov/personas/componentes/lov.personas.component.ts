import { Component, OnInit, Output, EventEmitter, ViewChild, HostListener, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';

@Component({
  selector: 'app-lov-personas',
  templateUrl: 'lov.personas.html',
  standalone: true,
  imports: [SharedModule, AutofocusDirective],
})
export class LovPersonasComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Output() eventoCliente = new EventEmitter();
  @Output() eventoFinConsulta = new EventEmitter<Number>();
  @Output() eventoPostQuery = new EventEmitter<any>();

  displayLov = false;
  cuenta = "";
  mostrarCuenta = false;
  editarFormulario = true;

  private sentenciaEmisor: string = 'in(select e.cpersona from TtesEmisor e)'; // solo para casos de emisores

  consultaAlertasFatca: boolean = false;

  constructor(router: Router, appService: AppService, public alertService: AlertService) {
    super(router, appService, 'TperPersonaDetalle', 'LOVPERSONA', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.initLov(this.formFiltros);
    // this.formFiltrosBase = this.formFiltros;
    // En los lov va 0 para no grabar log de transaccion.
    this.rqConsulta.grabarlog = '0';
  }

  consultar() {
    if (this.editarFormulario) {
      this.rqConsulta.CODIGOCONSULTA = 'LOVPERSONA';
      this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;

      if (!this.estaVacio(this.mfiltrosigual.pk_cpersona) && !this.estaVacio(this.mfiltrosesp.pk_cpersona)) {
        if (this.mfiltrosesp.pk_cpersona == this.sentenciaEmisor) {
          this.mfiltrosesp.pk_cpersona = ' in(select e.cpersona from TtesEmisor e) and t.pk.cpersona = ' + this.mfiltrosigual.pk_cpersona;
        }
      }

      this.crearDtoConsulta();
    }
    else {
      this.consultaApoderados();
    }
    const consulta: Consulta = this.getConsulta();
    super.consultar();
  }

  validaFiltrosConsulta(): boolean {

    if (this.editarFormulario) {
      if (this.estaVacio(this.mfiltrosigual.pk_cpersona) && this.estaVacio(this.mfiltrosigual.identificacion) && this.estaVacio(this.mfiltros.nombre)) {
        this.mostrarMensajeError('FILTROS DE CONSULTA REQUERIDOS');
        return false;
      }
    }
    return true;
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'nombre', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    if (!this.estaVacio(this.rqConsulta.informacionadicional) && this.rqConsulta.informacionadicional) {
      consulta.addSubquery('TperNatural', 'cnacionalidad', 'cnacionalidad', 'i.pk.cpersona = t.pk.cpersona and i.pk.ccompania = t.pk.ccompania')
      consulta.addSubqueryPorSentencia('select p.nombre from TgenNacionalidad p where p.pk = (select o.cnacionalidad from TperNatural o where o.pk.cpersona = t.pk.cpersona and o.pk.ccompania = t.pk.ccompania)', 'nnacionalidad');

    }
    consulta.setCantidad(15);
    this.addConsulta(consulta);
    return consulta;
  }

  consultarPorCuenta() {
    this.rqConsulta.CODIGOCONSULTA = 'LOVPERSONA';
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;

    this.crearDtoConsultaCuenta();
    const consulta: Consulta = this.getConsulta();
    super.consultar();
  }

  public crearDtoConsultaCuenta(): Consulta {
    let mfiltrosespecial = {
      "t.pk.cpersona = ": "j.cpersona",
      "t.pk.ccompania = ": this.appService.dtoServicios.mradicacion.ccompania,
      "j.pk=": "'" + this.cuenta + "'"
    };
    const consulta = super.crearConsulta("TvisOperacion j, " + " " + this.entityBean, 'Y', 't.nombre', null, mfiltrosespecial);
    consulta.setCantidad(15);
    this.addConsulta(consulta);
    return consulta;
  }
  public getConsulta(): Consulta {
    const consulta = super.getConsulta(this.alias);
    return consulta;
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (this.alias in resp) {
      let registro: any[] = resp[this.alias];
      this.eventoFinConsulta.emit(registro.length);
      this.eventoPostQuery.emit(registro);
    }

    if (!this.estaVacio(this.mfiltrosesp.pk_cpersona)) {
      if (this.mfiltrosesp.pk_cpersona.includes(this.sentenciaEmisor)) {
        this.mfiltrosesp.pk_cpersona = this.sentenciaEmisor;
      }
    }
  }


  grabar(): void {
    this.lmantenimiento = [];
    this.rqMantenimiento.CODMODULOORIGEN = this.mod;
    this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
    this.rqMantenimiento.cmodulo = 3;
    this.rqMantenimiento.ctransaccion = 2000;
    this.rqMantenimiento.identificacion = this.mfiltrosigual.identificacion;
    super.grabar();
  }

  public postCommit(resp: any) {
    this.enproceso = false;
    this.consultar();
  }

  public seleccionaRegistro(evento) {
    this.eventoCliente.emit({ registro: evento.data });
    // mensajes de alerta.
    if (!this.estaVacio(evento.data.alertacliente)) {
      this.alertService.mostrarAlerta(this.construirComentarios(evento.data.alertacliente), true);
    }
    // para oculatar el dialogo.
    this.displayLov = false;

    // consulta de alertas fatca
    if (this.consultaAlertasFatca) {
      this.consultarAlertasFatca(evento.data);
    }
  }

  construirComentarios(lcomentarios) {
    let mensaje = '';
    if (this.estaVacio(lcomentarios)) {
      return mensaje;
    }

    for (const msg of lcomentarios) {
      mensaje = mensaje + '<div class="card">' + msg + '</div>';
    }

    return mensaje;
  }

  showDialog() {
    this.displayLov = true;
  }

  public ejecutarCons(event) {
    this.consultar();
  }

  encerarFiltros() {
    this.mfiltrosigual.pk_cpersona = null;
    this.mfiltrosigual.identificacion = null;
    this.mfiltros.nombre = null;
    this.lregistros = [];
  }

  // evento teclas f7 f8 f9
  @HostListener('window:keyup', ['$event'])
  eventoTecla(e: KeyboardEvent) {
    let k = null;
    if (e.which) {
      k = e.which;
    } else if (e.keyCode) {
      k = e.keyCode;
    }
    // F7
    if (k === 118) {
      this.consultar();
      return false;
    }
    // F8
    if (k === 119) {
      this.consultarAnterior({ baseurl: environment.ZIMA_CORE_API });
      return false;
    }
    // F9
    if (k === 120) {
      this.consultarSiguiente({ baseurl: environment.ZIMA_CORE_API });
      return false;
    }
  }

  private consultarAlertasFatca(data: any) {
    const rqConsulta: any = new Object();
    rqConsulta.CODIGOCONSULTA = 'ALERTAFATCA';
    rqConsulta.cpersona = data.cpersona;
    rqConsulta.grabarlog = "0";
    rqConsulta.cmodulo = 3;
    rqConsulta.ctransaccion = 100;

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod === 'OK') {
            if (!this.estaVacio(resp.alertacliente)) {
              this.alertService.mostrarAlerta(this.construirComentarios(resp.alertacliente), true);
            }
          }
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  public consultaApoderados() {
    this.rqConsulta.CODIGOCONSULTA = 'LOVPERSONA';
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;

    this.crearDtoConsultaApoderados();
    const consulta: Consulta = this.getConsulta();
    super.consultar();
  }

  public crearDtoConsultaApoderados(): Consulta {
    let mfiltrosespecial = {
      "t.pk.cpersona = ": "j.pk.cpersonavinculada",
      "t.pk.ccompania = ": this.appService.dtoServicios.mradicacion.ccompania,
      "j.pk.cpersona =": this.mcampos.cpersona,
      "j.ctipovinculacion =": 27
    };
    const consulta = super.crearConsulta("TperVinculacionFamiliar j, " + " " + this.entityBean, 'Y', 't.nombre', null, mfiltrosespecial);
    consulta.setCantidad(15);
    this.addConsulta(consulta);
    return consulta;
  }

}
