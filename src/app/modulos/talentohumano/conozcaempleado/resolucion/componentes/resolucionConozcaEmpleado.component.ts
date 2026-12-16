import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService, SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { TicAccionesComponent } from '../submodulos/acciones.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { ConozcaEmpleadoComponent } from '../../ingreso/componentes/conozcaEmpleado.component';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-resolucion-conozcaempleado',
  templateUrl: 'resolucionConozcaEmpleado.html',
  standalone: true,
  imports: [SharedModule, LovUsuariosComponent, ConozcaEmpleadoComponent, JasperModule, TicAccionesComponent],
})
export class ResolucionConozcaEmpleadoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('repconempleado', { static: false })
  public jasper: JasperComponent;

  @ViewChild(TicAccionesComponent, { static: true })
  accionComponente: TicAccionesComponent;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  @ViewChild(ConozcaEmpleadoComponent, { static: false })
  private conozcaEmpleadoComponent: ConozcaEmpleadoComponent;

  public dialogPerson: boolean = false;

  public ltramite: SelectItem[] = [{ label: '...', value: null }];
  public lestado: SelectItem[] = [{ label: '...', value: null }];
  public lnivel: SelectItem[] = [{ label: '...', value: null }];
  public lnivelusuario: SelectItem[] = [];
  public lnivelusuarioOrg: any[] = [];

  public nivelSuperior: boolean = true;

  constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
    super(router, appService, 'TthuNatural', 'TTHUNATURAL', false, false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
    this.mcampos.consultartodos = false;
    this.mcampos.consultamultiplesagencias = false;
  }

  selectRegistro(registro: any) {
    let [reg] = this.accionComponente.lregistros.filter(o => { return o.cconpersona === registro.pk.cconpersona && o.anio === registro.pk.anio });

    if (this.estaVacio(reg)) {
      return this.mostrarMensajeError("NO TIENE UNA ACCIÓN ASIGNADA");
    }

    if (this.estaVacio(reg.mdatos.npersona)) {
      reg.mdatos = { npersona: null };
    }

    // para mostrar solo niveles superiores
    this.lnivel = this.accionComponente.lnivelOrig.filter(o => { return o.pk > reg.cnivel }).map(o => { return { value: o.pk, label: o.nombre } });

    if (this.lnivel.length == 1) {
      this.nivelSuperior = true;
    } else {
      this.nivelSuperior = false;
    }

    this.lnivel.unshift({ label: '...', value: null });

    this.accionComponente.selectRegistro(reg);
    super.selectRegistro(registro);
  }

  crearNuevo() {
    // No existe para el padre
  }

  actualizar() {
    this.controlTramiteResuelto();
    this.accionComponente.actualizar();
    super.actualizar();
  }

  eliminar() {
    // No existe para el padre
  }

  cancelar() {
    this.accionComponente.cancelar();
    super.cancelar();
  }

  // Inicia CONSULTA *********************
  consultar() {
    if (this.estaVacio(this.mcampos.cnivelusuarioseleccionado)) { // valida nivel seleccionado
      return this.mostrarMensajeError("SE REQUIERE SELECCIONAR UN NIVEL DE USUARIO.");
    }
    let [nivelusuario] = this.lnivelusuarioOrg.filter(o => { return o.cnivel == this.mcampos.cnivelusuarioseleccionado }); // extrae info del nivel de coincidencia

    if (this.estaVacio(nivelusuario)) {
      return this.mostrarMensajeError("NIVEL DE USUARIO NO EXISTE.");
    }

    if (this.estaVacio(this.mcampos.finicio) || this.estaVacio(this.mcampos.ffin)) {
      return this.mostrarMensajeError("LLENAR CAMPOS OBLIGATORIOS.");
    }

    this.rqConsulta.CODIGOCONSULTA = 'CONOZCA-EMPLEADO-NIVEL-USUARIO';
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.lconsulta = [];
    this.fijarFiltrosConsulta();
    // Consulta datos.
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cconpersona', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 10;
    consulta.addSubquery('TthuEstadoConozcaEmpleado', 'nombre', 'cestado', 'i.pk = t.cestado');
    consulta.addSubquery('TthuTipoTramiteConozcaEmpleado', 'nombre', 'ctramite', 'i.pk = t.ctramite');
    consulta.addSubquery('TthuConozcaEmpleadoAccion', 'fingreso', 'mfingreso', 'i.pk.cconpersona = t.pk.cconpersona and i.pk.anio = t.pk.anio');
    consulta.addSubquery('TthuPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.cconpersona = t.pk.cconpersona and i.pk.anio= t.pk.anio');
    consulta.addSubquery('TthuPersonaDetalle', 'pk.ccompania', 'ccompania', 'i.pk.cconpersona = t.pk.cconpersona and i.pk.anio= t.pk.anio');
    consulta.addSubquery('TthuPersonaDetalle', 'nombre', 'cnombre', 'i.pk.cconpersona = t.pk.cconpersona and i.pk.anio= t.pk.anio');

    this.addConsulta(consulta);

    const conConozcaPersonaAccion = this.accionComponente.crearDtoConsulta();
    this.addConsultaPorAlias(this.accionComponente.alias, conConozcaPersonaAccion);

    return consulta;
  }

  private fijarFiltrosConsulta() {
    let [nivelusuario] = this.lnivelusuarioOrg.filter(o => { return o.cnivel == this.mcampos.cnivelusuarioseleccionado }); // extrae info del nivel de coincidencia

    if (this.estaVacio(nivelusuario.mdatos.consultamultiplesagencias) || nivelusuario.mdatos.consultamultiplesagencias == false) {
      this.mcampos.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
    } else {
      delete this.mcampos.csucursal;
    }

    let rangoFecha = 'between ' + this.fechaToInteger(this.mcampos.finicio) + ' and ' + this.fechaToInteger(this.mcampos.ffin);

    //tthunatural
    this.mfiltros.cestado = '1'; // en tramite
    this.accionComponente.mfiltrosesp.fingreso = rangoFecha;

    //TthuConozcaEmpleadoAccion
    this.accionComponente.mfiltros.cnivel = nivelusuario.cnivel;


    //filtros de consultas
    if (this.mcampos.consultartodos == true) {
      if (this.estaVacio(this.mcampos.csucursal)) {
        //tthunatural
        this.mfiltrosesp.pk_cconpersona = `in ( select i.cconpersona from TthuConozcaEmpleadoAccion i where i.fingreso ${rangoFecha} and  i.cnivel = ${nivelusuario.cnivel} and t.pk.anio = i.pk.anio and i.cconpersona = t.pk.cconpersona)`;
        //tthuaccion
        const query_especial: string = `in (select k.pk.cconpersona from TthuNatural k where k.pk.cconpersona = t.cconpersona and k.pk.anio = t.pk.anio and k.cestado = ${this.mfiltros.cestado}) and t.cnivel = ${nivelusuario.cnivel}`;
        this.accionComponente.mfiltrosesp.cconpersona = query_especial;
      } else {
        //tthunatural
        this.mfiltrosesp.pk_cconpersona = `in ( select i.cconpersona from TthuConozcaEmpleadoAccion i left join TthuPersonaDetalle tpd on tpd.pk.cconpersona = i.pk.cconpersona and tpd.pk.anio = i.anio where i.fingreso ${rangoFecha} and  i.cnivel = ${nivelusuario.cnivel} and t.pk.anio = i.pk.anio and i.cconpersona = t.pk.cconpersona and tpd.csucursaling = ${this.mcampos.csucursal})`;
        //tthuaccion
        const query_especial: string = `in (select k.pk.cconpersona from TthuNatural k left join TthuPersonaDetalle tpd on tpd.pk.cconpersona = k.pk.cconpersona and tpd.pk.anio = k.pk.anio where k.pk.cconpersona = t.cconpersona and k.pk.anio = t.pk.anio and k.cestado = ${this.mfiltros.cestado} and tpd.csucursaling = ${this.mcampos.csucursal}) and t.cnivel = ${nivelusuario.cnivel}`;
        this.accionComponente.mfiltrosesp.cconpersona = query_especial;
      }
    } else {
      //tthunatural
      this.mfiltrosesp.pk_cconpersona = `in ( select i.cconpersona from TthuConozcaEmpleadoAccion i left join TthuPersonaDetalle tpd on tpd.pk.cconpersona = i.pk.cconpersona and tpd.pk.anio = i.anio where i.fingreso ${rangoFecha} and  i.cnivel = ${nivelusuario.cnivel} and t.pk.anio = i.pk.anio and i.cconpersona = t.pk.cconpersona and tpd.identificacion = '${this.mcampos.identificacion}')`;
      //tthuaccion
      const query_especial: string = `in (select k.pk.cconpersona from TthuNatural k left join TthuPersonaDetalle tpd on tpd.pk.cconpersona = k.pk.cconpersona and tpd.pk.anio = k.pk.anio where k.pk.cconpersona = t.cconpersona and k.pk.anio = t.pk.anio and k.cestado = ${this.mfiltros.cestado} and tpd.identificacion = '${this.mcampos.identificacion}') and t.cnivel = ${nivelusuario.cnivel}`;
      this.accionComponente.mfiltrosesp.cconpersona = query_especial;
    }

  }

  validaFiltrosConsulta(): boolean {
    if (this.estaVacio(this.mcampos.identificacion)) {
      if (this.mcampos.consultartodos == false) {
        this.mostrarMensajeError("FILTRO DE CONSULTA REQUERIDO");
        return false;
      }
    }
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.accionComponente.postQuery(resp);
  }

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.grabo) {
      return this.mostrarMensajeError("TRANSACCIÓN YA APLICADA");
    }
    this.lmantenimiento = []; // Encerar Mantenimiento

    this.crearDtoMantenimiento();
    super.addMantenimientoPorAlias(this.accionComponente.alias, this.accionComponente.getMantenimiento(1));
    super.grabar({ baseurl: environment.ZIMA_CORE_API });
  }

  private controlTramiteResuelto() {
    if (this.registro.cestado == '2') {
      this.registro.mdatos.cestadoaceptado = this.registro.cestado == '2' ? true : false;
      this.accionComponente.registro.aceptado = true;
      this.accionComponente.registro.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
      this.accionComponente.registro.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
    } else {
      this.accionComponente.registro.aceptado = null;
    }
  }

  validaGrabar() {
    return super.validaGrabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    this.accionComponente.postCommit(resp);
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consTramite = super.crearConsulta('TthuTipoTramiteConozcaEmpleado', 'Y', 't.nombre', {}, {});
    consTramite.cantidad = 100;
    this.addConsultaCatalogos('TRAMITE', consTramite, this.ltramite, super.llenaListaCatalogo, 'pk');


    const consEstado = super.crearConsulta('TthuEstadoConozcaEmpleado', 'Y', 't.nombre', {}, {});
    consEstado.cantidad = 100;
    this.addConsultaCatalogos('ESTADO', consEstado, this.lestado, super.llenaListaCatalogo, 'pk');

    const consNivel = super.crearConsulta('TthuNivel', 'Y', 't.nombre', {}, {}, {});
    consNivel.cantidad = 50;
    this.addConsultaCatalogos('NIVEL', consNivel, this.lnivel, super.llenaListaCatalogo, 'pk');

    const consNivelUsuario = super.crearConsulta('TthuNivelUsuario', 'Y', 't.cnivel', { cusuario: this.appService.dtoServicios.mradicacion.cusuario, ccompania: this.appService.dtoServicios.mradicacion.ccompania }, {}, {});
    consNivelUsuario.cantidad = 50;
    consNivelUsuario.addSubquery('TthuNivel', 'consultamultiplesagencias', 'consultamultiplesagencias', 'i.pk=t.cnivel');
    consNivelUsuario.addSubquery('TthuNivel', 'nombre', 'nombre', 'i.pk=t.cnivel');
    this.addConsultaCatalogos('NIVELUSUARIO', consNivelUsuario, this.lnivelusuario, null, 'cnivel');

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    if (!this.estaVacio(resp.NIVEL)) {
      this.accionComponente.lnivelOrig = resp.NIVEL;
    }
    if (!this.estaVacio(resp.CONCEPTO)) {
      this.accionComponente.lconceptoOrg = resp.CONCEPTO;
    }
    if (!this.estaVacio(resp.NIVELUSUARIO)) {
      this.lnivelusuarioOrg = resp.NIVELUSUARIO;
      this.lnivelusuario = resp.NIVELUSUARIO.map(o => { return { label: o.mdatos.nombre, value: o.cnivel } });
    }
  }

  /**Muestra lov de usuarios */
  mostrarLovUsuarios(): void {
    if (this.estaVacio(this.accionComponente.registro.cnivel)) {
      this.mostrarMensajeError("SELECCIONE UN NIVEL SUPERIOR PARA CONTINUAR LA CONSULTA.");
      return;
    }
    // es un caso especial que solo funciona para tickets el filtro especial para el lov de los usuarios
    this.lovUsuarios.rqConsulta.mdatos.mostrarusuariosniveltickets = true;
    this.lovUsuarios.mfiltrosigual.estatuscusuariocdetalle = 'ACT';
    this.lovUsuarios.mfiltrosesp["tu.cusuario"] = ` in (select i.cusuario from TthuNivelUsuario i where i.cnivel = ${this.accionComponente.registro.cnivel} ) `;
    this.lovUsuarios.showDialog();
  }

  /**Retorno de lov de usuarios. */
  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.accionComponente.registro.cusuario = reg.registro.mdatos.cusuario;
      this.accionComponente.registro.mdatos.npersona = reg.registro.mdatos.npersona;
    }
  }

  /**Muestra lov de personas */
  mostrarLovPersonas(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.cpersona = reg.registro.cpersona;
      /*   this.mcampos.identificacion = reg.registro.identificacion; */
      this.mcampos.nombre = reg.registro.nombre;
      this.consultar();
    }
  }


  limpiarCriterios(event: any) {
    if (event.checked) {
      this.mcampos.identificacion = null;
    }
  }

  public descargarReporte(reg: any): void {
    this.jasper.nombreReporteJasper = '14/conozcaempleado.jasper';
    this.jasper.nombreArchivo = 'CONOZCA_EMPLEADO_' + reg.pk.cconpersona;
    this.jasper.parametros.cpersona = reg.cpersona;
    this.jasper.parametros.cconpersona = reg.pk.cconpersona;
    this.jasper.parametros.anio = reg.pk.anio;

    this.jasper.generaReporteCore();
  }

  muestraReporte(reg) {
    if (this.grabo && reg.cestado == "2") {
      return true;
    } else {
      return false;
    }
  }
  consultaPersona(reg: any) {
    this.dialogPerson = true;
    this.conozcaEmpleadoComponent.mcampos.cpersona = reg.cpersona;
    this.conozcaEmpleadoComponent.mcampos.cconpersona = reg.pk.cconpersona;
    this.conozcaEmpleadoComponent.mcampos.anio = reg.pk.anio;
    this.conozcaEmpleadoComponent.consultar();
  }

}