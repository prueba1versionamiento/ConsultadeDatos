import { AfterViewInit, Component, OnInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { LovOperPlazoComponent } from '../../lov/oper/componentes/lov.operPlazo.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../util/componentes/jasper/jasper.module';


@Component({
  selector: 'app-premiopersona',
  templateUrl: 'registropremioespecial.html',
  standalone: true,
  imports: [SharedModule, JasperModule, LovOperPlazoComponent],
})
export class RegistroPremioEspecialComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  montoPDF = 0;
  obligatorioFActura = "";
  mostrarGrabar = false;
  registroAnterior;
  porcentajePremioAplicado = 0;
  porcentajePremioReal = 0;
  @ViewChild(LovOperPlazoComponent, { static: false })
  private lovOperacion: LovOperPlazoComponent;

  @Input()
  juridica: BaseComponent;

  estadoPremioInicial = "";
  mostrarLicitudFondos = false;
  mostrarOperacionRenovable = false;
  mostrararAdvertenciaPremio = false;
  ntipoProducto = "";
  nProducto = "";
  parametroParaMensajeEspecial = false;
  nplazoDias = 0;
  bloqueaeditporcentaje = false;
  parametroPremioMonto = 0;;
  montoPDFAnteriores = 0;
  csolicitud = 0;
  montorenovado = 0;

  public lestados: SelectItem[] = [{ label: '...', value: null }];

  public lnivel: SelectItem[] = [{ label: '...', value: null }];
  public cestadosseleccionados: string[] = [];
  public todosestados = true;
  public ffactura: any;
  public diaFacturaParametro;
  public mfiltrosespaUnificacion = {};



  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TplaPremio', 'PREMIO', true);
    this.componentehijo = this;
    this.mostrarLicitudFondos = false;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.mfiltros.ffin = this.fechaactual;
    this.bloqueaeditporcentaje = false;
    this.consultarCatalogos();
  }
  ngAfterViewInit() {
    this.formeditable = true;
    this.verificaValidacionForm = true;
  }

  crearNuevo() {
    super.crearNuevo();
    ///todos los datos del registro
  }

  actualizar() {
    super.actualizar();
  }

  eliminar() {
  }

  cancelar() {
  }

  // Inicia CONSULTA *********************
  consultar() {
    super.consultar();
  }

  consultarCatalogos() {
    this.encerarConsultaCatalogos();
    const consultaEstado = super.crearConsulta('TplaPremioEstatus', 'Y', 't.nombre', null, null);
    consultaEstado.cantidad = 10;
    this.addConsultaCatalogos('ESTADO', consultaEstado, this.lestados, this.llenarEstados, 'pk', this.componentehijo, false);
    const mfiltroparametrosEstadoInicialPremio = {};
    mfiltroparametrosEstadoInicialPremio['pk.codigo'] = 'ESTADO_INCIAL_PREMIO';
    const consultaParamEstadoPremio = super.crearConsulta('TplaParametros', 'N', 't.pk', mfiltroparametrosEstadoInicialPremio, null);
    this.addConsultaPorAlias('TPLAPARESTADOINCIALPREMIO', consultaParamEstadoPremio);
    const mfiltroparametrosPremioPorcentaje = {};
    mfiltroparametrosPremioPorcentaje['pk.codigo'] = 'PORCENTAJEPREMIO';
    const consultaParamPremioPorcentaje = super.crearConsulta('TplaParametros', 'N', 't.pk', mfiltroparametrosPremioPorcentaje, null);
    this.addConsultaPorAlias('TPLAPARAMETROSPREMIOPORCENTAJE', consultaParamPremioPorcentaje);
    const mfiltroparametrosDiaMaximoFactura = {};
    mfiltroparametrosDiaMaximoFactura['pk.codigo'] = 'DIA_MAXIMO_FACTURA_PREMIO';
    const consultaParamDiaMaximoFactura = super.crearConsulta('TplaParametros', 'N', 't.pk', mfiltroparametrosDiaMaximoFactura, null);
    this.addConsultaPorAlias('TPLAPARDIAMAXIMOFACTURA', consultaParamDiaMaximoFactura);
    const mfiltroparametrosPremioMonto = {};
    mfiltroparametrosPremioMonto['pk.codigo'] = 'MONTOMINIMOPREMIO';
    const consultaParamPremioMonto = super.crearConsulta('TplaParametros', 'N', 't.pk', mfiltroparametrosPremioMonto, null);
    this.addConsultaPorAlias('TPLAPARAMETROSPREMIOMONTO', consultaParamPremioMonto);
    this.ejecutarConsultaCatalogos();
    super.consultar();
  }

  consultaUnificacionPlazo(coperacion) {
    let mfiltrosespaUnificacion = {
      'j.csolicitud = ': 't.pk.csolicitud',
      't.aplicado =': 1,
      'j.pk=': +coperacion.toString()
    };
    const consultaOpereacionUnificacion = super.crearConsulta('TplaOperacion   j ,  TplaUnificacionPlazos', 'Y', 'j.pk', null, mfiltrosespaUnificacion);
    this.addConsultaPorAlias("UNIFICACIONPLAZOS", consultaOpereacionUnificacion);
    this.ejecutarConsultaCatalogos();
    super.consultar();
  }
  public llenarEstados(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null,): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, agregaRegistroVacio, componentehijo);
    componentehijo.todosestados = true;
    componentehijo.todosEstado();
  }
  public obtnerSumaUnificacionPlazo(listaPremio: any) {
    let montoUnificacion = 0;
    listaPremio.forEach(premio => {
      montoUnificacion = premio.monto + montoUnificacion
    });
    return montoUnificacion;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (resp.cod === 'OK') {
      this.parametroParaMensajeEspecial = false;
      if (typeof (resp.TPLAPARESTADOINCIALPREMIO) != "undefined") {
        this.estadoPremioInicial = resp.TPLAPARESTADOINCIALPREMIO.texto;
      }

      if (typeof (resp.TPLAPARDIAMAXIMOFACTURA) != "undefined") {
        this.diaFacturaParametro = resp.TPLAPARDIAMAXIMOFACTURA.numero;
      }
      if (typeof (resp.TPLAPARAMETROSPREMIOPORCENTAJE) != "undefined") {
        this.porcentajePremioReal = resp.TPLAPARAMETROSPREMIOPORCENTAJE.numero;
      }
      if (typeof (resp.TPLAPARAMETROSPREMIOMONTO) != "undefined") {
        this.parametroPremioMonto = resp.TPLAPARAMETROSPREMIOMONTO.numero
      }

      if (typeof (resp.UNIFICACIONPLAZOS) != "undefined") {
        if (resp.UNIFICACIONPLAZOS != null)
          this.montoPDF = this.montoPDF - this.obtnerSumaUnificacionPlazo(resp.UNIFICACIONPLAZOS);
      }
      if ((typeof (resp.PREMIO) != "undefined") || (typeof (resp.BPMTAREA) != "undefined")) {
        if (resp.PREMIO != null) {
          this.registroAnterior = this.clone(resp.PREMIO);
          this.registro = resp.PREMIO;
          if (typeof (this.registro.cestatus) != "undefined" && this.registro.cestatus === 'ANU') {
            this.mostrarGrabar = true;
            this.bloqueaeditporcentaje = false;
            this.rqMantenimiento.esnuevo = false;
            this.rqMantenimiento.actualizar = true;
          } else {
            this.mostrarGrabar = false;
            this.bloqueaeditporcentaje = true;
            this.porcentajePremioAplicado = this.registro.porcentajeaplicado;
            this.montoPDF = this.registro.monto;
            if (this.registro.mdatos.mensaje != "MIG") {
              if (this.registro.ffactura != null && this.registro.ffactura != "") {
                let fechaContable = super.integerToDate(parseInt(this.appService.dtoServicios.mradicacion.fcontable));
                let fechaFactura = new Date(this.registro.fentrega);
                if (fechaContable.getMonth() > fechaFactura.getMonth()) {
                  this.mostrarGrabar = false;
                } else {
                  this.mostrarGrabar = true;
                }
              }
              this.rqMantenimiento.esnuevo = false;
              this.rqMantenimiento.actualizar = true;
              if (this.registro.ffactura != null) {
                this.ffactura = super.integerToDate(this.registro.ffactura);

              }
            } else {
              this.mostrarGrabar = false;
              this.mostrarMensajeInfo("EL PREMIO PROVIENE DE UNA OPERACIÓN MIGRADA, NO SE PUEDE ACTUALIZAR");
            }
          }
        }
        else {
          if (typeof (resp.TPLAOPERACION) != "undefined") {
            if (resp.TPLAOPERACION != null) {
              if (resp.TPLAOPERACION.cestatus === 'VIG') {
                this.csolicitud = resp.TPLAOPERACION.csolicitud;
                this.montorenovado = resp.TPLAOPERACION.renovacion;
                //this.montoPDF = this.montoPDF - this.montorenovado + this.montoPDFAnteriores;
                if (resp.TPLAOPERACION.cproducto === 2) {
                  this.mostrarMensajeInfo("LA OPERACION INTERES ANTICIPADO NO APLICA PREMIO");
                  this.mostrarGrabar = false;
                  this.bloqueaeditporcentaje = true;
                } else {
                  if (this.montoPDF >= this.parametroPremioMonto && this.nplazoDias >= 365) {
                    if (resp.TPLAOPERACION.mdatos.estasadiferenciada != undefined && resp.TPLAOPERACION.mdatos.estasadiferenciada == null || !resp.TPLAOPERACION.mdatos.estasadiferenciada) {
                      this.mostrarGrabar = true;
                      this.bloqueaeditporcentaje = false;
                      this.parametroParaMensajeEspecial = true;
                      this.crearDtoConsultaBpmtarea(resp);
                    } else {
                      this.mostrarMensajeInfo("LA OPERACION TIENE UNA UNA APROBACION DE TASA DIFERENCIADA");
                      this.mostrarGrabar = false;
                      this.bloqueaeditporcentaje = true;
                    }
                  } else {
                    this.mostrarGrabar = false;
                    this.bloqueaeditporcentaje = true;
                    this.parametroParaMensajeEspecial = false;
                  }
                }
              } else {
                this.mostrarMensajeInfo("LA OPERACION HA SIDO CANCELADA");
                this.mostrarGrabar = false;
                this.bloqueaeditporcentaje = true;
                this.parametroParaMensajeEspecial = false;
              }
            }
          }
          if (typeof (resp.BPMTAREA) != "undefined") {
            if (resp.BPMTAREA != null) {
              if (resp.BPMTAREA.cresultado != null) {
                if (resp.BPMTAREA.cresultado.toUpperCase() != 'A') {
                  this.mostrarMensajeInfo("ESTA OPERACION SE ENCUENTRA EN " + resp.BPMTAREA.nombre.toUpperCase() + " CON ESTADO: " + resp.BPMTAREA.cresultado.toUpperCase());
                  this.mostrarGrabar = false;
                  this.bloqueaeditporcentaje = true;
                  this.parametroParaMensajeEspecial = false;
                }
              } else {
                this.mostrarGrabar = false;
                this.bloqueaeditporcentaje = true;
                this.parametroParaMensajeEspecial = true;
              }
            }
          }
          if (this.parametroParaMensajeEspecial && resp.hasOwnProperty('BPMTAREA') && resp.BPMTAREA.cresultado != null) {
            this.mostrarMensajeInfo("LA OPERACIÓN APLICA PARA PREMIO PREMIO");
          } else if (!this.parametroParaMensajeEspecial && resp.hasOwnProperty('TPLAOPERACION') && resp.TPLAOPERACION.cproducto != 2) {
            this.mostrarMensajeInfo("ESTA OPERACIÓN NO CUMPLE LOS PARAMETROS PARA PREMIO");
          } else if (this.parametroParaMensajeEspecial && resp.hasOwnProperty('BPMTAREA') && resp.BPMTAREA.cresultado == null) {
            this.mostrarMensajeInfo("ESTA OPERACION SE ENCUENTRA EN BUZÓN PENDIENTE DE APROBACION");
            this.parametroParaMensajeEspecial = false;
          }
        }
      }

    }
  }

  mostrarLovOperacionPlazo(): void {
    this.lovOperacion.showDialogPersona();
  }

  fijarLovOperacionPlazoSelec(reg: any): void {
    this.limpiarMensajes();
    this.mcampos.coperacion = reg.registro.coperacion;
    this.montoPDF = reg.registro.monto;
    this.ntipoProducto = reg.registro.ntipoproducto;
    this.nProducto = reg.registro.nproducto;
    this.nplazoDias = reg.registro.plazo;
    this.porcentajePremioAplicado = 0;
    this.crearDtoConsulta();
    this.creaDtoConsultaTarea();
    this.consultaUnificacionPlazo(reg.registro.coperacion);
    super.consultar();
    this.csolicitud = reg.registro.csolicitud;
    this.consultaTablaPremios();

  }

  // Fin CONSULTA *********************


  manejarDatosLovOperacionPlazo(reg: any): void {
    this.limpiarMensajes();
    this.mcampos.coperacion = reg.OPERACION[0].coperacion;
    this.montoPDF = reg.TPLAOPERACION[0].monto;
    this.ntipoProducto = reg.TPLAOPERACION[0].n_tipoproducto;
    this.nProducto = reg.TPLAOPERACION[0].n_producto;
    this.nplazoDias = reg.TPLAOPERACION[0].plazo;
    this.porcentajePremioAplicado = 0;
    this.crearDtoConsulta();
    this.creaDtoConsultaTarea();
    this.consultaUnificacionPlazo(reg.OPERACION[0].coperacion);
    super.consultar();
    this.csolicitud = reg.TPLAOPERACION[0].csolicitud;
    this.consultaTablaPremios();

  }
  // Inicia MANTENIMIENTO *********************
  public grabar(): void {
    // this.actualizar();
    this.lmantenimiento = []; // Encerar Mantenimiento
    //this.crearDtoMantenimiento();
    var d = new Date();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    if (d.getDate() <= this.diaFacturaParametro) {
      this.registrarPremio(this.mcampos.coperacion, this.porcentajePremioAplicado, this.montoPDF, this.registro.cestatus === 'ANU');
      super.grabar();
      this.bloqueaeditporcentaje = true;
    } else {
      this.mostrarMensajeError("NO PUEDE ACTUALIZAR PREMIO PORQUE SUPERA EL DÍA " + this.diaFacturaParametro + " DEL MES (DÍA MÁXIMA DE ENTREGA FACTURA)");
    }

  }

  validaGrabar() {
    if (this.registro.pk.coperacion == undefined || this.registro.pk.coperacion == null) {
      this.mostrarMensajeError("DEBE SELECCIONAR UNA OPERACIÓN");
      return false;
    }
    if (this.porcentajePremioAplicado <= 0 || this.porcentajePremioAplicado > this.porcentajePremioReal) {
      this.mostrarMensajeError("EL PORCENTAJE APLICADO EXCEDE EL MAXIMO");
      return false;
    }
    if (this.nplazoDias < 365) {
      this.mostrarMensajeError("NO CUMPLE EL PLAZO EN DIAS");
      return false;
    }
    return true;
  }
  public registrarPremio(copereacion: string, porcentajeAplicado: number, montoMaximo: any, editando: boolean) {
    this.registro.pk.coperacion = copereacion;
    this.registro.pk.cmodulo = this.mod;
    this.registro.cestatus = 'ING';
    this.registro.cusuarioapertura = this.appService.dtoServicios.mradicacion.cusuario;
    this.registro.porcentajeaplicado = porcentajeAplicado;
    this.registro.montomaximo = ((this.porcentajePremioAplicado / 100) * this.montoPDF).toFixed(2);
    this.registro.fapertura = this.fechaactualinteger;
    this.registro.esnuevo = !editando;
    this.registro.monto = this.montoPDF;
    this.registro.actualizar = editando;
    this.registro.porcentajereal = this.porcentajePremioReal;
    this.registro.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
    this.registro.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
    super.selectRegistro(this.registro);
    this.rqMantenimiento.tran = this.tran;
    this.rqMantenimiento.cmodulo = this.mod;
    this.rqMantenimiento.ctransaccion = this.tran;
    this.rqMantenimiento.esnuevo = !editando;
    this.rqMantenimiento.actualizar = editando;
    this.crearDtoMantenimiento();
    return this.rqMantenimiento;
  }


  public crearDtoMantenimiento() {
    this.rqMantenimiento.cmodulo = this.mod;
    this.rqMantenimiento.ctransaccion = this.tran;
    const mantenimiento = super.getMantenimiento(1);
    if (this.rqMantenimiento.actualizar)
      mantenimiento.upd = [this.registro];
    if (this.rqMantenimiento.esnuevo)
      mantenimiento.ins = [this.registro];
    this.rqMantenimiento.copereacion = this.registro.pk.coperacion;
    this.rqMantenimiento.cmodulo = this.registro.pk.cmodulo;
    this.rqMantenimiento.PREMIO = mantenimiento;
  }

  public postCommit(resp: any) {
    if (resp.cod == "OK") {
      this.mostrarMensajeSuccess("PREMIO REGISTRADO EXITOSAMENTE");
      this.mostrarGrabar = false;
      this.lovOperacion.limpiarMensajes();
      this.consultar();
    }
  }

  /**Muestra lov de personas */
  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }
  public crearDtoConsulta() {
    this.mfiltros = {};
    this.mfiltros.pk_coperacion = this.mcampos.coperacion;
    const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, {});
    consulta.addSubquery('TplaPremioEstatus', 'nombre', 'nombre', 'i.pk=t.cestatus');
    consulta.addSubqueryPorSentencia('select p.nombre from TperPersonaDetalle p where (p.pk.cpersona) = (select  a.cpersonaproveedor from TplaPremio a where a.pk.coperacion=t.pk.coperacion)', 'nProveedor');
    this.addConsulta(consulta);
    return consulta;

  }
  consultaParamsolicitud: any;
  public creaDtoConsultaTarea() {
    const mfiltrocsolicitud = {};
    mfiltrocsolicitud['pk'] = this.mcampos.coperacion;
    this.consultaParamsolicitud = super.crearConsulta('TplaOperacion', 'N', '', mfiltrocsolicitud, null);
    this.consultaParamsolicitud.addSubquery('TplaSolicitud', 'estasadiferenciada', 'estasadiferenciada', 'i.pk=t.csolicitud');
    this.addConsultaPorAlias('TPLAOPERACION', this.consultaParamsolicitud);
  }

  public crearDtoConsultaBpmtarea(res: any) {
    this.encerarConsulta();
    this.mfiltros = {};
    this.mfiltros.idrelacionado = res.TPLAOPERACION.csolicitud;
    this.mfiltros.cmodulo = this.mod;
    this.mfiltros.ctareadefinicion = 3;
    const consulta = super.crearConsulta('TbpmTareas', 'N', '', this.mfiltros, {});
    this.addConsultaPorAlias('BPMTAREA', consulta);
    this.consultar();
  }
  /**Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
      this.mcampos.identificacion = reg.registro.identificacion;
      this.mostrarLovOperacion();
      this.lovOperacion.consultar();
    }
  }



  /**Muestra lov de operaciones de cartera. */
  mostrarLovOperacion(): void {
    if (this.estaVacio(this.mfiltros.cpersona)) {
      this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
      return;
    }
    this.mostrarOperacionRenovable = false;
    this.mostrarLicitudFondos = false;
    this.lovOperacion.mfiltros.cpersona = this.mfiltros.cpersona;
    this.lovOperacion.rqConsulta.mdatos = { "CONSULTAPREMIO": "TRUE" };
    this.lovOperacion.showDialog();
    const mfiltroparametros = {};
    mfiltroparametros['pk.codigo'] = 'MONTOMAXIMOLAVADOACTIOS';
    const consultaParamMontoMaximo = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltroparametros, null);
    this.addConsultaPorAlias('TGENPARAMETROS', consultaParamMontoMaximo);
    super.consultar();
  }
  public actualizarValorPremio() {
    this.registro.montomaximo = ((this.registro.porcentajeaplicado / 100) * this.montoPDF).toFixed(2)
  }

  public consultaTablaPremios() {
    if (this.csolicitud > 0) {
      const rqConsulta: any = new Object();
      rqConsulta.CODIGOCONSULTA = 'CONSULTAVALORPREMIOSANTERIORES';
      rqConsulta.csolicitud = this.csolicitud;

      this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
        .subscribe(
          resp => {
            this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
            if (resp.cod == 'OK') {
              if (resp.montoPremioAnteriores != undefined)
                this.montoPDFAnteriores = resp.montoPremioAnteriores;
              return;
            } else {
              console.log("todo por error")
            }

          },
          error => {
            this.appService.dtoServicios.manejoError(this.tabid, error);
          });
    }
  }

}
