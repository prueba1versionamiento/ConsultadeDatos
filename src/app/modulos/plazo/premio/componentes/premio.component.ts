import { AfterViewInit, Component, OnInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { LovProveedorComponent } from '../../../proveedores/lov/proveedor/componentes/lov.proveedor.component';
import { LovOperPlazoComponent } from '../../lov/oper/componentes/lov.operPlazo.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../util/componentes/jasper/jasper.module';


@Component({
  selector: 'app-premio',
  templateUrl: 'premio.html',
  standalone: true,
  imports: [SharedModule, LovProveedorComponent, JasperModule, LovOperPlazoComponent]
})
export class PremioComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  montoPDF = 0;
  obligatorioFActura = "";
  mostrarGrabar = true;
  registroAnterior;
  @ViewChild(LovProveedorComponent, { static: false })
  private lovProveedores: LovProveedorComponent;


  @ViewChild(LovOperPlazoComponent, { static: false })
  private lovOperacion: LovOperPlazoComponent;

  @ViewChild('plazo', { static: false })
  public jasper: JasperComponent;

  @Input()
  juridica: BaseComponent;

  estadoPremioInicial = "";
  mostrarLicitudFondos = false;
  mostrarOperacionRenovable = false;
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
  }

  eliminar() {
  }

  cancelar() {
  }

  // Inicia CONSULTA *********************
  consultar() {
  }

  consultarCatalogos() {
    this.encerarConsultaCatalogos();
    const consultaEstado = super.crearConsulta('TplaPremioEstatus', 'Y', 't.nombre', null, null);
    consultaEstado.cantidad = 100;
    this.addConsultaCatalogos('ESTADO', consultaEstado, this.lestados, this.llenarEstados, 'pk', this.componentehijo, false);

    const mfiltroparametrosEstadoInicialPremio = {};
    mfiltroparametrosEstadoInicialPremio['pk.codigo'] = 'ESTADO_INCIAL_PREMIO';
    const consultaParamEstadoPremio = super.crearConsulta('TplaParametros', 'N', 't.pk', mfiltroparametrosEstadoInicialPremio, null);
    this.addConsultaPorAlias('TPLAPARESTADOINCIALPREMIO', consultaParamEstadoPremio);

    const mfiltroparametrosDiaMaximoFactura = {};
    mfiltroparametrosDiaMaximoFactura['pk.codigo'] = 'DIA_MAXIMO_FACTURA_PREMIO';
    const consultaParamDiaMaximoFactura = super.crearConsulta('TplaParametros', 'N', 't.pk', mfiltroparametrosDiaMaximoFactura, null);
    this.addConsultaPorAlias('TPLAPARDIAMAXIMOFACTURA', consultaParamDiaMaximoFactura);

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

  validaFiltrosConsulta(): boolean {
    return true;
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

      if (typeof (resp.TPLAPARESTADOINCIALPREMIO) != "undefined") {
        this.estadoPremioInicial = resp.TPLAPARESTADOINCIALPREMIO.texto;
      }

      if (typeof (resp.TPLAPARDIAMAXIMOFACTURA) != "undefined") {
        this.diaFacturaParametro = resp.TPLAPARDIAMAXIMOFACTURA.numero;
      }


      if (typeof (resp.UNIFICACIONPLAZOS) != "undefined") {
        if (resp.UNIFICACIONPLAZOS != null) {

        }

      }
      if (typeof (resp.PREMIO) != "undefined") {
        if (resp.PREMIO != null) {
          this.registroAnterior = this.clone(resp.PREMIO);
          this.registro = resp.PREMIO;
          this.montoPDF = resp.PREMIO.monto;
          if (this.registro.mdatos.mensaje != "MIG") {

            if (this.registro.ffactura != null && this.registro.ffactura != "") {
              let fechaContable = super.integerToDate(parseInt(this.appService.dtoServicios.mradicacion.fcontable));
              let fechaFactura = new Date(this.registro.fentrega);
              if (fechaContable.getMonth() > fechaFactura.getMonth()) {
                // this.mostrarGrabar = false;
              } else {
                this.mostrarGrabar = true;
              }
            }
            this.rqMantenimiento.esnuevo = false;
            this.rqMantenimiento.actualizar = true;
            if (this.registro.ffactura != null) {
              this.ffactura = super.integerToDate(this.registro.ffactura);

            }
            if (this.registro.cestatus == "ING") {
              this.mostrarMensajeInfo("EL PREMIO ESTÁ PENDIENTE DE APROBACIÓN");
              this.mostrarGrabar = false;
            }
            if (this.registro.cestatus == "ANU") {
              this.mostrarMensajeInfo("PREMIO NEGADO, INGRESE UNA NUEVA SOLICITUD");
              this.mostrarGrabar = false;
            }
          } else {
            this.mostrarGrabar = false;
            this.mostrarMensajeInfo("EL PREMIO PROVIENE DE UNA OPERACIÓN MIGRADA, NO SE PUEDE ACTUALIZAR");
          }
        }
        else {
          this.mostrarMensajeInfo("LA OPERACIÓN NO TIENE PREMIO");
          this.mostrarGrabar = false;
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
    this.crearDtoConsulta();
    this.consultaUnificacionPlazo(reg.registro.coperacion);
    super.consultar();

  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  public grabar(): void {
    this.actualizar();
    this.lmantenimiento = []; // Encerar Mantenimiento
    if (this.ffactura != null)
      this.registro.ffactura = super.fechaToInteger(this.ffactura);
    if (this.registro.numerofactura != this.registroAnterior.numerofactura) {
      this.registro.cusuariofactura = this.appService.dtoServicios.mradicacion.cusuario;
      this.registro.fasignacionfactura = this.fechaactual;
    }
    this.crearDtoMantenimiento();
    var d = new Date();

    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    if (d.getDate() <= this.diaFacturaParametro) {
      super.grabar();
    } else {
      this.mostrarMensajeError("NO PUEDE ACTUALIZAR PREMIO PORQUE SUPERA EL DÍA " + this.diaFacturaParametro + " DEL MES (DÍA MÁXIMA DE ENTREGA FACTURA)");
    }

  }

  validaGrabar() {
    if (this.registro.pk.coperacion == undefined || this.registro.pk.coperacion == null) {
      this.mostrarMensajeError("DEBE SELECCIONAR UNA OPERACIÓN");
      return false;
    }
    return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO PREMIOS');
  }

  public registrarPremio(copereacion: string, cmodulo: number, porcentajeAplicado: number, montoMaximo: any) {
    this.registro.pk.coperacion = copereacion;
    this.registro.pk.cmodulo = cmodulo;
    this.rqMantenimiento.tran = 73;
    this.rqMantenimiento.cmodulo = 6;
    this.rqMantenimiento.ctransaccion = 73;
    this.rqMantenimiento.esnuevo = true;
    this.rqMantenimiento.actualizar = false;
    this.registro.porcentajeaplicado = porcentajeAplicado;
    this.registro.montomaximo = montoMaximo;
    this.registro.fapertura = this.fechaactualinteger;
    this.registro.esnuevo = true;
    this.registro.actualizar = false;
    this.crearDtoMantenimiento();
    return this.rqMantenimiento;
  }


  public crearDtoMantenimiento() {
    this.rqMantenimiento.cmodulo = 6;
    this.rqMantenimiento.ctransaccion = 73;
    const mantenimiento = super.getMantenimiento(1);
    if (this.rqMantenimiento.actualizar)
      mantenimiento.upd = [this.registro];
    if (this.rqMantenimiento.esnuevo)
      mantenimiento.ins = [this.registro];
    this.rqMantenimiento.copereacion = this.registro.pk.coperacion;
    this.rqMantenimiento.cmodulo = this.registro.pk.cmodulo;
    this.rqMantenimiento.PREMIO = mantenimiento;
    //super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    if (resp.cod == "OK") {
      this.mostrarGrabar = false;
      if (this.registro.cestatus == 'ENT')
        this.GenerarSolicitud();
    }
  }

  /**Muestra lov de personas */
  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }

  /**Muestra lov de personas */
  mostrarLovPreoveedores(): void {
    this.lovProveedores.showDialog();
  }

  public crearDtoConsulta() {
    this.mfiltros = {};
    this.mfiltros.pk_coperacion = this.mcampos.coperacion;
    this.mfiltrosesp = {};
    const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, {});
    consulta.addSubquery('TplaPremioEstatus', 'nombre', 'nombre', 'i.pk=t.cestatus');
    consulta.addSubquery('TplaOperacion', 'mensaje', 'mensaje', 'i.pk=t.pk.coperacion');
    consulta.addSubqueryPorSentencia('select p.nombre from TperPersonaDetalle p where (p.pk.cpersona) = (select  a.cpersonaproveedor from TplaPremio a where a.pk.coperacion=t.pk.coperacion)', 'nProveedor');
    this.addConsulta(consulta);

    return consulta;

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

  /**Retorno de lov de operacion. */
  manejarDatosLovOperacionPlazo(reg: any): void {
    if (reg.OPERACION.length > 0) {
      this.limpiarMensajes();
      this.mcampos.coperacion = reg.OPERACION[0].coperacion;
      this.crearDtoConsulta();
      this.consultaUnificacionPlazo(reg.OPERACION[0].coperacion);
      super.consultar();
      /* this.rqMantenimiento.esnuevo=false;
       this.rqMantenimiento.actualizar=true;   
       if(this.registro.cestatus==this.estadoPremioInicial){
       this.ffactura= super.integerToDate(this.registro.ffactura);
       }else{
         this.mostrarMensajeError("EL PREMIO DE LA OPERACIÓN NO ESTA EN ESTADO "+ this.estadoPremioInicial);
         this.componentehijo.mostrarGrabar= false;
         super.grabo=false;
       }*/
    }
  }

  public actualizarValorPremio() {
    this.registro.montomaximo = ((this.registro.porcentajeaplicado / 100) * this.montoPDF).toFixed(2)
  }

  FijarlovProveedor(reg: any) {
    this.registro.cpersonaproveedor = reg.registro.cpersona;
    this.registro.mdatos.nProveedor = reg.registro.nombre;
  }



  public todosEstado() {
    if (this.todosestados) {
      this.cestadosseleccionados = [];
      for (const i in this.lestados) {
        if (this.lestados.hasOwnProperty(i)) {
          const valor = this.lestados[i].value;
          if (this.cestadosseleccionados.indexOf(valor) < 0) {
            this.cestadosseleccionados.push(valor);
          }
        }
      }
    } else {
      this.cestadosseleccionados = null;
    }
  }
  actualizarEstado() {
    if (this.registro.cestatus == "ENT") {
      this.obligatorioFActura = "required";
    }
    else {
      this.obligatorioFActura = "";
    }
  }

  GenerarSolicitud(): void {
    this.jasper.nombreReporteJasper = '6/ActaEntregaPremio.jasper';
    this.jasper.nombreArchivo = 'ACTA_PREMIO';
    this.jasper.parametros.coperacion = this.registro.pk.coperacion;
    this.jasper.generaReporteCore();
  }
}
