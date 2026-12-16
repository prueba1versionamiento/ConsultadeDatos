import { SelectItem } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild, EventEmitter, OnDestroy, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { environment } from 'src/environments/environment';
import { NgxSpinnerService } from "ngx-spinner";
import { ValidadorHuellaVistaComponent } from '../validadorhuella/componentes/validadorHuellaVista.component';
import { HuellaPersonaDto } from '../validadorhuella/componentes/huellaPersona.dto';

@Component({
  selector: 'app-validador-tramite-huella',
  template: `<app-validador-huella-vista></app-validador-huella-vista>`,
  standalone: true,
  imports: [ValidadorHuellaVistaComponent]
})
export class ValidadorHuellaTramitesComponent extends BaseComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild(ValidadorHuellaVistaComponent, { static: true })
  private validadorHuella: ValidadorHuellaVistaComponent;

  @Input() componentePrincipal: BaseComponent;

  public validaHuellaInicioTramite: boolean = false;

  private lfirmantes: HuellaPersonaDto[] = [];

  private funcionEjecuta: string = '';


  constructor(router: Router, appService: AppService, public alertService: AlertService, private spinner: NgxSpinnerService) {
    super(router, appService, 'ABSTRACT', 'VALIDADORHUELLA', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    this.consultarCatalogos();

    this.validadorHuella.onHuellaValidadaListener.subscribe(event => {
      if (this.funcionEjecuta == 'respuestaVerificacionHuella') {
        this.componentePrincipal[this.funcionEjecuta](event.exito);
      }
      if (event.exito) {
        this.grabo = true;
        this.consulto = true;
        if (this.mcampos.ejecutaGrabar) {
          this.componentePrincipal.grabar();
        } else {
          this.componentePrincipal[this.funcionEjecuta]();
        }
      }

    });
  }

  ngAfterViewInit() {
  }

  ngOnDestroy(): void {
  }

  crearNuevo() {
    super.crearNuevo();
  }

  actualizar() {
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  consultar() {
    this.crearDtoConsulta();

    // Para que la consulta del backend de biometria tenga un canal y usuario
    this.rqConsulta.u = this.appService.dtoServicios.mradicacion.cusuario;
    this.rqConsulta.ccanal = this.appService.dtoServicios.mradicacion.ccanal;
    super.consultar({ baseurl: environment.ZIMA_BIOMETRIA_API });
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  grabar(): void {
    this.lmantenimiento = [];

    super.grabar({ baseurl: environment.ZIMA_BIOMETRIA_API });
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);

  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaParams = super.crearConsulta('TbioParametros', 'Y', 't.nombre', { pk_codigo: 'VALIDAR_HUELLA_EN_TRAMITES' }, null, null);
    consultaParams.cantidad = 20;
    this.addConsultaCatalogos('BIOPARAMETROS', consultaParams, null, super.llenaListaCatalogo, 'pk_codigo');

    // Para que la consulta de catalogo del backend de biometria tenga un canal y usuario
    this.rqConsultaCatalogos.u = this.appService.dtoServicios.mradicacion.cusuario;
    this.rqConsultaCatalogos.ccanal = this.appService.dtoServicios.mradicacion.ccanal;
    this.ejecutarConsultaCatalogos({ autoconscatalogo: false, baseurl: environment.ZIMA_BIOMETRIA_API });
  }

  postQueryCatalogos(resp) {
    let lparams = resp.BIOPARAMETROS;
    if (lparams) {
      lparams.forEach(item => {
        if (item.pk.codigo == 'VALIDAR_HUELLA_EN_TRAMITES') {
          this.mcampos.huellaTramite = this.clone(item.texto == 'true' ? true : false);
        }
      });
    }
  }

  fijarDatosPersonaConsultaFirmantes(reg: any, ejecutarmetodoGrabar = true, nombrefuncionEjecutar: string = "grabar") {
    this.mcampos.ejecutaGrabar = ejecutarmetodoGrabar;
    this.funcionEjecuta = nombrefuncionEjecutar;
    //this.validaHuellaInicioTramite = this.clone(this.mcampos.huellaTramite);
    this.validaHuellaInicioTramite = this.validaHuellaInicioTramite;
    this.consultaPorRepresentante(reg);
  }

  /**
   * Metodo que fija los datos del firmante
   * @param reg registro del firmante
   * @param ejecutarmetodoGrabar Si es true cuando verifica la huella se ejecuta el metodo grabar del componente principal
   * @param nombrefuncionEjecutar Nombre de la funcion que puede ejecutar despues de algun proceso
   * @param ejecutarFuncion Ejecuta o no la funcion de forma inmediata.
   */
  fijarDatosPersona(reg: any, ejecutarmetodoGrabar = true, nombrefuncionEjecutar: string = "grabar", ejecutarFuncion = true) {
    this.validaHuellaInicioTramite = reg.firmadigital;
    this.mcampos.ejecutaGrabar = ejecutarmetodoGrabar;
    this.funcionEjecuta = nombrefuncionEjecutar;

    //this.validaHuellaInicioTramite = this.clone(this.mcampos.huellaTramite);
    let cmodulo = this.componentePrincipal.mod;
    if (reg.tp == "J") {
      if (cmodulo == 5) {
        this.validaHuellaInicioTramite = false;
        return;
      }
      this.consultaPorRepresentante(reg);
      return;
    }

    this.validadorHuella.lpersonas = [];
    let huelladto = new HuellaPersonaDto();
    huelladto.cpersona = reg.cpersona;
    huelladto.identificacion = reg.identificacion;
    huelladto.nombre = reg.nombre;
    huelladto.crelacionfirma = reg.relacion;
    huelladto.titulo = `Firmante: 1`;
    this.validadorHuella.lpersonas.push(huelladto);
    this.grabo = false;
    this.consulto = false;
    if (ejecutarmetodoGrabar == false && nombrefuncionEjecutar != null && nombrefuncionEjecutar != 'grabar' && ejecutarFuncion) {
      this.componentePrincipal[this.funcionEjecuta]();
    }
  }

  pasaValidaciones(): boolean {
    if (!this.validaHuellaInicioTramite) return true;

    if (this.consulto) return true;
    this.consulto = false;

    if (this.grabo) return true;
    this.grabo = false;

    let lpersonashuella = [...this.validadorHuella.lpersonas];
    lpersonashuella.forEach(item => {
      item.imagenCapturada = null;
    });

    this.validadorHuella.validarHuellaDigitalTramites();

    return false;
  }

  consultaPorRepresentante(reg: any) {
    const rqConsulta: any = new Object();
    rqConsulta.CODIGOCONSULTA = "FIRMANTESTRAMITE";
    rqConsulta.tipopersona = this.estaVacio(reg.tp) ? "" : reg.tp;
    rqConsulta.cpersonalov = reg.cpersona;
    rqConsulta.cmodulo = 20;
    rqConsulta.ctransaccion = 40;

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_TRAMITES_API })
      .subscribe(
        (resp) => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== "OK") {
            return;
          }
          this.validadorHuella.lpersonas = [];
          this.lfirmantes = resp.LFIRMANTESTRAMITE;
          this.validadorHuella.lpersonas = this.lfirmantes;

          this.pasaValidaciones();
        },
        (error) => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        }
      );
  }

  cambioEstadoHuella(validarHuella: boolean) {
    this.validaHuellaInicioTramite = validarHuella;
  }
}

