import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService, SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { TicAccionesComponent } from '../submodulos/tic.acciones.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { SharedModule } from '../../../../../util/shared/shared.module';
import { TicDocAnexo } from '../componentes/_tic.docAnexo.component';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';

@Component({
  selector: 'app-tic-tickets',
  templateUrl: 'tic.tickets.html',
  standalone: true,
  imports: [SharedModule, TicAccionesComponent, LovPersonasComponent, LovUsuariosComponent, TicDocAnexo, DocsTransaccionModule]
})
export class TicTicketsComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(TicAccionesComponent, { static: true })
  accionComponente: TicAccionesComponent;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  @ViewChild(TicDocAnexo, { static: true })
  ticDocAnexo: TicDocAnexo;

  @ViewChild('docAnexo', { static: true })
  docsportransaccion: DocsTransaccionComponent;

  public ltipoticket: SelectItem[] = [{ label: '...', value: null }];
  public lcanalrecepcion: SelectItem[] = [{ label: '...', value: null }];
  public ltipotransaccion: SelectItem[] = [{ label: '...', value: null }];
  public lestado: SelectItem[] = [{ label: '...', value: null }];
  public ltiporesolucion: SelectItem[] = [{ label: '...', value: null }];
  public lmodulos: SelectItem[] = [{ label: '...', value: null }];
  public lconcepto: SelectItem[] = [{ label: '...', value: null }];
  public lprioridad: SelectItem[] = [{ label: '...', value: null }];
  public lnivel: SelectItem[] = [{ label: '...', value: null }];
  public ltiporeclamo: SelectItem[] = [{ label: '...', value: null }];
  public lnivelusuario: SelectItem[] = [];
  public lnivelusuarioOrg: any[] = [];

  public opcionesClienteSocio: any[] = [{ label: 'SI', value: true }, { label: 'NO', value: false }];
  public esClienteSocio: boolean = true;

  public esReclamoQueja: String = 'R'; // R reclamo, Q queja u otro tipo de queja

  public maceptado: any[] = [{ name: 'Si', key: true }, { name: 'No', key: false }];
  public anular: boolean = false;
  private lvl_oficial_atencion_cliente = 3;
  private ROLBALCON = "41";
  private ROLRESPAGENCIA = "58";
  private ROLATENCIONCLIENTE = "328";
  private ROLGESTOROPERATIVO = "410";

  public esagrupacionregistros = false

  constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
    super(router, appService, 'TticTicket', 'TTICTICKET', false, false);
  }


  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
    this.mcampos.consultartodos = true;
    this.mcampos.consultamultiplesagencias = false;
    if (this.tran == 111) {
      this.mcampos.consultartodos = true;
      this.mcampos.consultamultiplesagencias = true;
    }
  }


  selectRegistro(registro: any, eliminar: boolean = false) {

    this.anular = eliminar;
    if (this.tran == 110 || (this.tran == 111 && !eliminar)) {
      let [reg] = this.accionComponente.lregistros.filter(o => { return o.ticketid == registro.pk });

      if (this.estaVacio(reg)) {
        return this.mostrarMensajeError("NO TIENE UNA ACCIÓN ASIGNADA AL TICKET");
      }

      if (this.estaVacio(reg.mdatos.npersona)) {
        reg.mdatos = { npersona: null };
      }

      // para mostrar solo niveles superiores
      this.lnivel = [];
      if (!this.estaVacio(this.mcampos.textogrupo) && this.tran === 110) {
        const numerosArray = this.mcampos.textogrupo.split(',').map(num => parseInt(num, 10));
        this.lnivel = this.accionComponente.lnivelOrig.filter(o => numerosArray.includes(o.pk)).map(o => ({ value: o.pk, label: o.nombre }));
      }
      if (this.tran !== 110) {
        this.lnivel = this.accionComponente.lnivelOrig.filter(o => { return o.pk > reg.cnivel }).map(o => { return { value: o.pk, label: o.nombre } });
      }
      this.lnivel.unshift({ label: '...', value: null });

      // para sacar el tipo de ticket | R => reclamo | Q => queja
      const [regcon] = this.accionComponente.lconceptoOrg.filter(o => {
        return o.pk == registro.cconcepto;
      });
      if (!this.estaVacio(regcon)) {
        this.esReclamoQueja = regcon.ctipoticket;
      }

      this.accionComponente.selectRegistro(reg);
    }
    // this.ticDocAnexo.buscarDoc(registro.pk)
    this.seleccionarRegDocs(registro)
    this.ticDocAnexo.buscarDoc(registro.pk)
    super.selectRegistro(registro);


  }

  seleccionarRegDocs(registro: any) {
    this.componentedocs = this.docsportransaccion;
    this.componentedocs.cmodulodocs = this.mod;
    this.componentedocs.ctransacciondocs = 101;
    this.componentedocs.valoridrelacionado = "ane-" + registro.pk;
    this.componentedocs.consultarDocumentos();
    this.componentedocs.mostrarSubir = false;
    this.componentedocs.esRequerido = false;
    this.componentedocs.componenteprincipal.docup = false;
  }

  crearNuevo() {
    // No existe para el padre
  }

  actualizar() {
    if (this.registro.mdatos.anular) {
      this.registro.cestado = "3";
    } else {
      this.registro.comentarioanulacion = null;
    }

    if (this.tran == 110) {
      this.controlTramiteResuelto();
      this.accionComponente.actualizar();
    }
    super.actualizar();
  }

  eliminar() {
    // No existe para el padre
  }

  cancelar() {
    if (this.tran == 110) {
      this.accionComponente.cancelar();
    }
    super.cancelar();
  }

  // Inicia CONSULTA *********************
  consultar() {
    if (this.estaVacio(this.mcampos.finicio)) {
      super.mostrarMensajeError('FECHA INICIO REQUERIDA');
      return;
    }

    if (this.estaVacio(this.mcampos.ffin)) {
      super.mostrarMensajeError('FECHA FIN REQUERIDA');
      return;
    }

    this.mfiltrosesp.frecepcion = 'between ' + this.fechaToInteger(this.mcampos.finicio) + ' and ' + this.fechaToInteger(this.mcampos.ffin);

    // Control de que el usuario puede procesar un ticket del nivel
    if (this.tran == 110 || this.tran == 111) {
      this.rqConsulta.CODIGOCONSULTA = 'TICKETS-NIVEL-USUARIO';
    }
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.lconsulta = [];
    this.validaFiltrosConsulta();
    this.fijarFiltrosConsulta();
    // Consulta datos.
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 100;
    consulta.addSubquery('TticConcepto', 'nombre', 'nconcepto', 'i.pk=t.cconcepto');
    consulta.addSubquery('TticConcepto', 'cmodulo', 'cmodulo', 'i.pk=t.cconcepto');
    consulta.addSubquery('TticConcepto', 'ctiporeclamo', 'ctiporeclamo', 'i.pk=t.cconcepto');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nusuarioingreso', 'i.pk.ccompania=' + this.appService.dtoServicios.mradicacion.ccompania + ' and i.pk.cpersona=(select ud.cpersona from TsegUsuarioDetalle ud where t.cusuarioing=ud.pk.cusuario and ud.pk.ccompania=i.pk.ccompania)');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nusuariomodificacion', 'i.pk.ccompania=' + this.appService.dtoServicios.mradicacion.ccompania + ' and i.pk.cpersona=(select ud.cpersona from TsegUsuarioDetalle ud where t.cusuariomod=ud.pk.cusuario and ud.pk.ccompania=i.pk.ccompania)');
    this.addConsulta(consulta);

    if (this.tran == 110 || this.tran == 111) {
      const conTicketAccion = this.accionComponente.crearDtoConsulta();
      this.addConsultaPorAlias(this.accionComponente.alias, conTicketAccion);
    }

    if (this.tran == 110) {
      const mFiltroGrupoBalcon = {};
      mFiltroGrupoBalcon['pk.codigo'] = 'GRUPO_BALCONSERVICIOS';
      const consGrupoBalcon = super.crearConsulta('TticParametros', 'N', 't.pk', mFiltroGrupoBalcon, null);
      this.addConsultaPorAlias('GRUPOBALCON', consGrupoBalcon);

      const mFiltroGrupoGestor = {};
      mFiltroGrupoGestor['pk.codigo'] = 'GRUPO_GESTOROPERATIVO';
      const consGrupoGestor = super.crearConsulta('TticParametros', 'N', 't.pk', mFiltroGrupoGestor, null);
      this.addConsultaPorAlias('GRUPOGESTOR', consGrupoGestor);

      const mFiltroRespAgencia = {};
      mFiltroRespAgencia['pk.codigo'] = 'GRUPO_RESPAGENCIA';
      const consRespAgencia = super.crearConsulta('TticParametros', 'N', 't.pk', mFiltroRespAgencia, null);
      this.addConsultaPorAlias('GRUPORESAGENCIA', consRespAgencia);

      const mFiltroAtencion = {};
      mFiltroAtencion['pk.codigo'] = 'GRUPO_ATENCIONCLIENTE';
      const consAtencion = super.crearConsulta('TticParametros', 'N', 't.pk', mFiltroAtencion, null);
      this.addConsultaPorAlias('GRUPOATENCIONSC', consAtencion);
    }
    return consulta;
  }

  private fijarFiltrosConsulta() {

    this.mfiltros.cestado = '1'; // en tramite
    if (this.tran == 111) {
      let [nivelusuario] = this.lnivelusuarioOrg.filter(o => { return o.cnivel == this.lvl_oficial_atencion_cliente });
      if (this.estaVacio(nivelusuario)) { // valida nivel seleccionado
        this.mostrarMensajeError("NO TIENE EL NIVEL REQUERIDO PARA ESTA TRANSACCION.");
        return;
      }
      //this.mfiltrosesp.pk = `in ( select i.ticketid from TticTicketAccion i where (i.cusuario = '${this.appService.dtoServicios.mradicacion.cusuario}' or i.cusuario is null) )`; //and i.cnivel <= ${nivelusuario.cnivel}
      //const queryespecial: string = `in (select i.ticketid from TticTicketAccion i inner join TticTicket k on k.pk = i.ticketid where k.cestado = ${this.mfiltros.cestado}  and ( i.cusuario = '${this.appService.dtoServicios.mradicacion.cusuario}' or i.cusuario is null ))`; //and i.cnivel <= ${nivelusuario.cnivel}
      //this.accionComponente.mfiltrosesp.ticketid = queryespecial;
      this.accionComponente.mfiltrosesp.fingreso = 'between ' + this.fechaToInteger(this.mcampos.finicio) + ' and ' + this.fechaToInteger(this.mcampos.ffin);
      // this.accionComponente.mfiltros.cnivel = nivelusuario.cnivel;
    }

    if (this.tran == 110) {


      if (this.estaVacio(this.mcampos.cnivelusuarioseleccionado)) { // valida nivel seleccionado
        this.mostrarMensajeError("SE REQUIERE SELECCIONAR UN NIVEL DE USUARIO.");
        return;

      }

      let [nivelusuario] = this.lnivelusuarioOrg.filter(o => { return o.cnivel == this.mcampos.cnivelusuarioseleccionado }); // extrae info del nivel de coincidencia

      if (this.estaVacio(nivelusuario)) {
        this.mostrarMensajeError("NIVEL DE USUARIO NO EXISTE.");
        return;
      }

      this.mfiltrosesp.pk = `in ( select i.ticketid from TticTicketAccion i where (i.cusuario = '${this.appService.dtoServicios.mradicacion.cusuario}' or i.cusuario is null) and i.cnivel = ${nivelusuario.cnivel} )`;
      if (nivelusuario.mdatos.consultamultiplesagencias == false) {
        this.mfiltros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
      } else {
        delete this.mfiltros.csucursal;
      }

      this.accionComponente.mfiltros.cnivel = nivelusuario.cnivel;
      if (this.mcampos.consultartodos == true) {
        const queryespecial: string = `in (select i.ticketid from TticTicketAccion i inner join TticTicket k on k.pk = i.ticketid where k.cestado = ${this.mfiltros.cestado} and i.cnivel = ${nivelusuario.cnivel} and ( i.cusuario = '${this.appService.dtoServicios.mradicacion.cusuario}' or i.cusuario is null ) )`;
        if (this.estaVacio(this.mfiltros.csucursal)) {
          this.accionComponente.mfiltrosesp.ticketid = queryespecial;
        } else {
          this.accionComponente.mfiltrosesp.ticketid = `${queryespecial.substring(0, queryespecial.length - 1)} and k.csucursal = ${this.mfiltros.csucursal} )`;
        }
      } else {
        this.accionComponente.mfiltrosesp.ticketid = `in (select i.pk from TticTicket i where i.identificacion = '${this.mfiltros.identificacion}' and i.cestado = '${this.mfiltros.cestado}' )`;
      }
    }

  }

  queryPorNivel(cnivel: number): string {
    if (this.tran !== 111) {
      return `i.cnivel = ${cnivel}`;
    }
  }

  validaFiltrosConsulta(): boolean {
    if (this.tran == 111) {
      this.mcampos.consultartodos = true;
      return true;
    }

    if (this.tran === 110) {
      if (this.estaVacio(this.mcampos.cnivelusuarioseleccionado)) {
        this.mostrarMensajeError("SE REQUIERE SELECCIONAR UN NIVEL DE USUARIO");
        return false;
      }
    }

    if (this.estaVacio(this.mfiltros.identificacion)) {
      if (this.esClienteSocio == false) {
        this.mostrarMensajeError("IDENTIFICACIÓN REQUERIDA");
        return false;
      }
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
    if (this.tran == 110 || this.tran == 111) {
      this.accionComponente.postQuery(resp);
      this.addAccionTikectRegistro();
    }
    if (this.tran == 110) {
      this.agregarTextoGrupoEscala(resp);
    }

  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.grabo) {
      return this.mostrarMensajeError("TRANSACCIÓN YA APLICADA");
    }

    if (this.estaVacio(this.mfiltros.cpersona) && !this.mcampos.consultartodos) {
      super.mostrarMensajeError('SE REQUIERE COMPLETAR LOS CAMPOS OBLIGATORIOS');
      return;
    }

    this.lmantenimiento = []; // Encerar Mantenimiento

    this.crearDtoMantenimiento();

    if (this.tran == 110) {
      super.addMantenimientoPorAlias(this.accionComponente.alias, this.accionComponente.getMantenimiento(1));
      const arrMantenimiento = this.accionComponente.getMantenimiento(1);
      if (this.estaVacio(arrMantenimiento['upd'])) {
        super.mostrarMensajeError('NO EXISTE REGISTROS MODIFICADOS A PROCESAR');
        return;
      }
    }

    if (this.tran == 120) {
      this.componentedocs = null;
    }

    super.grabar({ baseurl: environment.ZIMA_CORE_API });
    this.consultar();
  }

  private controlTramiteResuelto() {
    if (this.registro.cestado == '2') {
      this.accionComponente.registro.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
      this.registro.frespuesta = this.appService.dtoServicios.mradicacion.ftrabajo;
    }
    if (this.registro.cestado == '2' && this.accionComponente.registro.cnivel > 0) {
      this.accionComponente.registro.cierreconescalamiento = true;
      this.accionComponente.registro.cierreconsolucion = false;
    }
    if (this.registro.cestado == '2' && this.accionComponente.registro.cnivel == 0) {
      this.accionComponente.registro.cierreconsolucion = true;
      this.accionComponente.registro.cierreconescalamiento = false;
    }
    if (this.registro.cestado == '1') {
      this.accionComponente.registro.cierreconsolucion = false;
      this.accionComponente.registro.cierreconescalamiento = false;
      this.accionComponente.registro.comentario = null;
      this.accionComponente.registro.aceptado = null;
      this.registro.comentario = null;
      this.registro.interesrestuido = null;
      this.registro.montorestituido = null;
      this.registro.ctiporesolucion = null;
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
    if (this.tran == 110) {
      this.accionComponente.postCommit(resp);
    }
    this.consultar();
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const conTipotick = super.crearConsulta('TticTipoTicket', 'Y', 't.nombre', {}, {}, {});
    conTipotick.cantidad = 100;
    this.addConsultaCatalogos('TIPOTICKET', conTipotick, this.ltipoticket, super.llenaListaCatalogo, 'pk');

    const conCanalRecepcion = super.crearConsulta('TticCanalRecepcion', 'Y', 't.nombre', {}, {}, {});
    conCanalRecepcion.cantidad = 100;
    this.addConsultaCatalogos('CANALRECEPCION', conCanalRecepcion, this.lcanalrecepcion, super.llenaListaCatalogo, 'pk');

    const conTipoTrans = super.crearConsulta('TticTipoTransaccion', 'Y', 't.nombre', {}, {});
    conTipoTrans.cantidad = 100;
    this.addConsultaCatalogos('TIPOTRANSACCION', conTipoTrans, this.ltipotransaccion, super.llenaListaCatalogo, 'pk');

    const consEstado = super.crearConsulta('TticEstado', 'Y', 't.nombre', {}, {});
    consEstado.cantidad = 100;
    this.addConsultaCatalogos('ESTADO', consEstado, this.lestado, null, 'pk');

    const consTipoResolucion = super.crearConsulta('TticTipoResolucion', 'Y', 't.nombre', {}, {}, {});
    consTipoResolucion.cantidad = 100;
    this.addConsultaCatalogos('TIPORESOLUCION', consTipoResolucion, this.ltiporesolucion, super.llenaListaCatalogo, 'pk');

    const consConcepto = super.crearConsulta('TticConcepto', 'Y', 't.cmodulo', {}, {});
    consConcepto.cantidad = 100;
    this.addConsultaCatalogos('CONCEPTO', consConcepto, this.lconcepto, super.llenaListaCatalogo, 'pk');

    const consPrioridad = super.crearConsulta('TticPrioridad', 'Y', 't.nombre', {}, {}, {});
    consPrioridad.cantidad = 100;
    this.addConsultaCatalogos('PRIORIDAD', consPrioridad, this.lprioridad, super.llenaListaCatalogo, 'pk');

    const consReclamo = super.crearConsulta('TticTipoReclamo', 'Y', 't.nombre', {}, {}, {});
    consReclamo.cantidad = 100;
    this.addConsultaCatalogos('TIPORECLAMO', consReclamo, this.ltiporeclamo, super.llenaListaCatalogo, 'pk');

    const consultamod = super.crearConsulta('TgenModulo', 'Y', 't.nombre', {}, { pk: 'in (select DISTINCT i.cmodulo from TticConcepto i)' });
    consultamod.cantidad = 200;
    this.addConsultaCatalogos('MODULOS', consultamod, this.lmodulos, this.llenaListaCatalogo, 'pk');

    const consNivel = super.crearConsulta('TticNivel', 'Y', 't.nombre', {}, {}, {});
    consNivel.cantidad = 50;
    this.addConsultaCatalogos('NIVEL', consNivel, this.lnivel, super.llenaListaCatalogo, 'pk');

    const consNivelUsuario = super.crearConsulta('TticNivelUsuario', 'Y', 't.cnivel', { cusuario: this.appService.dtoServicios.mradicacion.cusuario, ccompania: this.appService.dtoServicios.mradicacion.ccompania }, {}, {});
    consNivelUsuario.cantidad = 50;
    consNivelUsuario.addSubquery('TticNivel', 'consultamultiplesagencias', 'consultamultiplesagencias', 'i.pk=t.cnivel');
    consNivelUsuario.addSubquery('TticNivel', 'nombre', 'nombre', 'i.pk=t.cnivel');
    this.addConsultaCatalogos('NIVELUSUARIO', consNivelUsuario, this.lnivelusuario, null, 'cnivel');

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    if (!this.estaVacio(resp.ESTADO)) {
      resp.ESTADO.forEach(item => {
        if (this.tran == 110 || this.tran == 111) {
          if (item.pk != '3') {
            this.lestado.push({ label: item.nombre, value: item.pk });
          }
        } else {
          this.lestado.push({ label: item.nombre, value: item.pk });
        }
      });
    }


    if (this.tran == 110 || this.tran == 111) {
      if (!this.estaVacio(resp.NIVEL)) {
        this.accionComponente.lnivelOrig = resp.NIVEL;
      }
      if (!this.estaVacio(resp.CONCEPTO)) {
        this.accionComponente.lconceptoOrg = resp.CONCEPTO;
      }
    }
    if (!this.estaVacio(resp.NIVELUSUARIO)) {
      this.lnivelusuarioOrg = resp.NIVELUSUARIO;
      if (this.tran === 110) {
        this.lnivelusuario = resp.NIVELUSUARIO.filter(o => { return o.cusuario === this.appService.dtoServicios.mradicacion.cusuario }).map(o => { return { label: o.mdatos.nombre, value: o.cnivel } });
      } else {
        this.lnivelusuario = resp.NIVELUSUARIO.map(o => { return { label: o.mdatos.nombre, value: o.cnivel } });
      }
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
    this.lovUsuarios.mfiltrosesp["tu.cusuario"] = ` in (select i.cusuario from TticNivelUsuario i where i.cnivel = ${this.accionComponente.registro.cnivel} ) `;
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
      this.mfiltros.identificacion = reg.registro.identificacion;
      this.mcampos.nombre = reg.registro.nombre;
      this.mcampos.consultartodos = false;
      this.consultar();
    }
  }

  agregarTextoGrupoEscala(resp: any) {
    this.mcampos.textogrupo = null;
    if (this.tran == 110) {
      if (!this.estaVacio(resp.GRUPOBALCON) && this.appService.crol === this.ROLBALCON) {
        this.mcampos.textogrupo = resp.GRUPOBALCON.texto;
      }
      if (!this.estaVacio(resp.GRUPOGESTOR) && this.appService.crol === this.ROLGESTOROPERATIVO) {
        this.mcampos.textogrupo = resp.GRUPOGESTOR.texto;
      }
      if (!this.estaVacio(resp.GRUPORESAGENCIA) && this.appService.crol === this.ROLRESPAGENCIA) {
        this.mcampos.textogrupo = resp.GRUPORESAGENCIA.texto;
      }
      if (!this.estaVacio(resp.GRUPOATENCIONSC) && this.appService.crol === this.ROLATENCIONCLIENTE) {
        this.mcampos.textogrupo = resp.GRUPOATENCIONSC.texto;
      }
    }
  }

  setearPersona() {
    this.mfiltros.cpersona = null;
    this.mfiltros.identificacion = null;
    this.mcampos.nombre = null;
  }

  addAccionTikectRegistro() {
    if (this.lregistros.length > 0) {
      // Crear un mapa de acciones por ticketid
      const accionesPorTicketId = {};

      this.accionComponente.lregistros.forEach(accion => {
        const ticketId = accion.ticketid;
        if (!accionesPorTicketId[ticketId]) {
          accionesPorTicketId[ticketId] = [];
        }
        accionesPorTicketId[ticketId].push(accion);
      });

      // Recorrer los registros y asignarles la lista de acciones
      for (let i = 0; i < this.lregistros.length; i++) {
        const ticketIdActual = this.lregistros[i].pk;
        this.lregistros[i].mdatos.ticketAccion = accionesPorTicketId[ticketIdActual] || [];
      }
    }
  }

  toggleRow(row: any) {
    row.$expanded = !row.$expanded;
  }
}


